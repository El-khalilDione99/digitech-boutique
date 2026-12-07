import type { OrderStatus } from "./orders";

export type Period = "jour" | "7j" | "mois" | "annee";

export const PERIOD_LABELS: Record<Period, string> = {
  jour: "Aujourd'hui",
  "7j": "7 jours",
  mois: "Ce mois",
  annee: "Année",
};

export function isPeriod(v: string | undefined): v is Period {
  return v === "jour" || v === "7j" || v === "mois" || v === "annee";
}

export type Range = { from: Date; to: Date };

// Le Sénégal est à UTC+0 toute l'année : les journées UTC sont les journées locales.
function startOfDayUTC(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function periodRange(period: Period, now: Date): Range {
  const today = startOfDayUTC(now);
  switch (period) {
    case "jour":
      return { from: today, to: now };
    case "7j":
      return { from: new Date(today.getTime() - 6 * 86_400_000), to: now };
    case "mois":
      return { from: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), to: now };
    case "annee":
      return { from: new Date(Date.UTC(now.getUTCFullYear(), 0, 1)), to: now };
  }
}

export type MetricsOrder = {
  status: OrderStatus;
  createdAt: Date;
  deliveredAt: Date | null;
  subtotal: number;
  items: { unitCost: number; quantity: number }[];
};

export type MetricsExpense = {
  date: string; // AAAA-MM-JJ
  category: "publicite" | "livraison" | "autre";
  amount: number;
};

export type Dashboard = {
  /** Ventes de produits livrées sur la période (hors frais de livraison payés par le client). */
  revenue: number;
  costOfGoods: number;
  expensesTotal: number;
  expensesByCategory: Record<MetricsExpense["category"], number>;
  /** Chiffre d'affaires − prix d'achat − dépenses. */
  profit: number;
  ordersReceived: number;
  deliveredCount: number;
  cancelledCount: number;
  pendingCount: number;
  /** % de livrées parmi les commandes reçues sur la période et déjà traitées ; null s'il n'y en a pas. */
  deliveryRate: number | null;
  averageBasket: number;
  last7Days: { day: string; revenue: number }[];
};

const inRange = (d: Date, r: Range) => d >= r.from && d <= r.to;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function computeDashboard(
  orders: MetricsOrder[],
  expenses: MetricsExpense[],
  range: Range,
  now: Date,
): Dashboard {
  const delivered = orders.filter((o) => o.status === "livree" && o.deliveredAt && inRange(o.deliveredAt, range));
  const revenue = delivered.reduce((s, o) => s + o.subtotal, 0);
  const costOfGoods = delivered.reduce(
    (s, o) => s + o.items.reduce((t, i) => t + i.unitCost * i.quantity, 0),
    0,
  );

  const fromKey = dayKey(range.from);
  const toKey = dayKey(range.to);
  const expensesByCategory = { publicite: 0, livraison: 0, autre: 0 };
  for (const e of expenses) {
    if (e.date >= fromKey && e.date <= toKey) expensesByCategory[e.category] += e.amount;
  }
  const expensesTotal = expensesByCategory.publicite + expensesByCategory.livraison + expensesByCategory.autre;

  const received = orders.filter((o) => inRange(o.createdAt, range));
  const receivedDelivered = received.filter((o) => o.status === "livree").length;
  const receivedCancelled = received.filter((o) => o.status === "annulee").length;
  const closed = receivedDelivered + receivedCancelled;

  const today = startOfDayUTC(now);
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const day = dayKey(new Date(today.getTime() - (6 - i) * 86_400_000));
    const dayRevenue = orders
      .filter((o) => o.status === "livree" && o.deliveredAt && dayKey(o.deliveredAt) === day)
      .reduce((s, o) => s + o.subtotal, 0);
    return { day, revenue: dayRevenue };
  });

  return {
    revenue,
    costOfGoods,
    expensesTotal,
    expensesByCategory,
    profit: revenue - costOfGoods - expensesTotal,
    ordersReceived: received.length,
    deliveredCount: delivered.length,
    cancelledCount: receivedCancelled,
    pendingCount: received.filter((o) => o.status === "nouvelle" || o.status === "confirmee").length,
    deliveryRate: closed === 0 ? null : Math.round((receivedDelivered / closed) * 100),
    averageBasket: delivered.length === 0 ? 0 : Math.round(revenue / delivered.length),
    last7Days,
  };
}
