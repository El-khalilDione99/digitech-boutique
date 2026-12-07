import "server-only";
import { and, asc, desc, eq, gt, ilike, ne, or } from "drizzle-orm";
import { connection } from "next/server";
import { getDb, schema } from "@/db";
import type { Settings } from "@/db/schema";

const { products, orders, orderItems, settings } = schema;

/** Champs visibles par les clients : jamais le prix d'achat. */
const publicProductColumns = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  category: products.category,
  tagline: products.tagline,
  benefits: products.benefits,
  description: products.description,
  price: products.price,
  compareAtPrice: products.compareAtPrice,
  stock: products.stock,
  images: products.images,
};

export type PublicProduct = {
  id: number;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  benefits: string[];
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
};

const DEFAULT_SETTINGS: Settings = {
  id: 1,
  shopPhone: "",
  deliveryFeeDakar: 0,
  deliveryFeeRegions: 0,
  updatedAt: new Date(0),
};

export async function getSettings(): Promise<Settings> {
  await connection();
  const row = await getDb().query.settings.findFirst({ where: eq(settings.id, 1) });
  return row ?? DEFAULT_SETTINGS;
}

export async function listVisibleProducts(filter: { category?: string; q?: string }): Promise<PublicProduct[]> {
  await connection();
  const conditions = [eq(products.visible, true)];
  if (filter.category) conditions.push(eq(products.category, filter.category));
  if (filter.q) {
    const pattern = `%${filter.q.replace(/[%_\\]/g, "\\$&")}%`;
    conditions.push(or(ilike(products.name, pattern), ilike(products.tagline, pattern))!);
  }
  return getDb()
    .select(publicProductColumns)
    .from(products)
    .where(and(...conditions))
    // Produits en stock d'abord, puis les plus récents.
    .orderBy(desc(gt(products.stock, 0)), desc(products.createdAt));
}

export async function getVisibleProductBySlug(slug: string): Promise<PublicProduct | null> {
  await connection();
  const [row] = await getDb()
    .select(publicProductColumns)
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.visible, true)))
    .limit(1);
  return row ?? null;
}

export async function listRelatedProducts(product: PublicProduct, limit = 2): Promise<PublicProduct[]> {
  await connection();
  return getDb()
    .select(publicProductColumns)
    .from(products)
    .where(and(eq(products.visible, true), ne(products.id, product.id), gt(products.stock, 0)))
    // Même catégorie d'abord.
    .orderBy(desc(eq(products.category, product.category)), asc(products.price))
    .limit(limit);
}

export async function getOrderByToken(token: string) {
  await connection();
  const db = getDb();
  const order = await db.query.orders.findFirst({ where: eq(orders.publicToken, token) });
  if (!order) return null;
  const items = await db
    .select({ productName: orderItems.productName, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  return {
    id: order.id,
    total: order.total,
    status: order.status,
    items,
  };
}
