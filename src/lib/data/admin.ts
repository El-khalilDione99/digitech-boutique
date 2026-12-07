import "server-only";
import { and, asc, desc, eq, gte, inArray, isNotNull, lte, or, sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb, schema } from "@/db";
import type { Order, OrderItem, OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { computeDashboard, periodRange, type Period } from "@/lib/metrics";

const { products, orders, orderItems, expenses } = schema;

/*
 * Toutes les lectures admin vérifient la session elles-mêmes (couche d'accès
 * aux données) : même appelées par erreur depuis une page publique, elles
 * ne renvoient rien sans connexion admin.
 */

export async function getDashboard(period: Period) {
  await requireAdmin();
  await connection();
  const now = new Date();
  const range = periodRange(period, now);
  // Les 7 derniers jours peuvent déborder de la période « aujourd'hui ».
  const sevenDaysAgo = periodRange("7j", now).from;
  const from = range.from < sevenDaysAgo ? range.from : sevenDaysAgo;
  const db = getDb();

  const rows = await db
    .select()
    .from(orders)
    .where(or(gte(orders.createdAt, from), and(isNotNull(orders.deliveredAt), gte(orders.deliveredAt, from))));
  const items = rows.length
    ? await db
        .select({ orderId: orderItems.orderId, unitCost: orderItems.unitCost, quantity: orderItems.quantity })
        .from(orderItems)
        .where(inArray(orderItems.orderId, rows.map((r) => r.id)))
    : [];
  const itemsByOrder = Map.groupBy(items, (i) => i.orderId);

  const expenseRows = await db
    .select({ date: expenses.date, category: expenses.category, amount: expenses.amount })
    .from(expenses)
    .where(gte(expenses.date, range.from.toISOString().slice(0, 10)));

  const dashboard = computeDashboard(
    rows.map((o) => ({ ...o, items: itemsByOrder.get(o.id) ?? [] })),
    expenseRows,
    range,
    now,
  );

  const toHandle = await listOrdersWithItems({ statuses: ["nouvelle", "confirmee"], limit: 5 });
  const lowStock = await db
    .select({ id: products.id, name: products.name, stock: products.stock })
    .from(products)
    .where(and(eq(products.visible, true), lte(products.stock, 2)))
    .orderBy(asc(products.stock))
    .limit(5);

  return { dashboard, toHandle, lowStock };
}

export type OrderWithItems = Order & { items: OrderItem[] };

async function listOrdersWithItems(opts: { statuses?: OrderStatus[]; limit?: number }): Promise<OrderWithItems[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(orders)
    .where(opts.statuses ? inArray(orders.status, opts.statuses) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(opts.limit ?? 200);
  if (rows.length === 0) return [];
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, rows.map((r) => r.id)))
    .orderBy(asc(orderItems.id));
  const byOrder = Map.groupBy(items, (i) => i.orderId);
  return rows.map((o) => ({ ...o, items: byOrder.get(o.id) ?? [] }));
}

export async function listOrders(status: OrderStatus | null) {
  await requireAdmin();
  await connection();
  const list = await listOrdersWithItems({ statuses: status ? [status] : undefined, limit: 200 });
  const counts = await getDb()
    .select({ status: orders.status, count: sql<number>`count(*)::int` })
    .from(orders)
    .groupBy(orders.status);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c.count])) as Partial<Record<OrderStatus, number>>;
  return { orders: list, counts: byStatus };
}

export async function listAllProducts() {
  await requireAdmin();
  await connection();
  return getDb().select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductForAdmin(id: number) {
  await requireAdmin();
  await connection();
  return (await getDb().query.products.findFirst({ where: eq(products.id, id) })) ?? null;
}

export async function listProductChoices() {
  await requireAdmin();
  await connection();
  return getDb()
    .select({ id: products.id, name: products.name, price: products.price, stock: products.stock })
    .from(products)
    .orderBy(asc(products.name));
}

export async function listExpenses(fromDay: string) {
  await requireAdmin();
  await connection();
  return getDb()
    .select()
    .from(expenses)
    .where(gte(expenses.date, fromDay))
    .orderBy(desc(expenses.date), desc(expenses.id));
}
