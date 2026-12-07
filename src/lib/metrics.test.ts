import { test } from "node:test";
import assert from "node:assert/strict";
import { computeDashboard, periodRange, type MetricsOrder } from "./metrics";

const now = new Date("2026-12-07T15:00:00Z");

function order(p: Partial<MetricsOrder> & Pick<MetricsOrder, "status">): MetricsOrder {
  return {
    createdAt: new Date("2026-12-05T10:00:00Z"),
    deliveredAt: null,
    subtotal: 0,
    items: [],
    ...p,
  };
}

test("périodes", () => {
  assert.deepEqual(periodRange("jour", now).from, new Date("2026-12-07T00:00:00Z"));
  assert.deepEqual(periodRange("mois", now).from, new Date("2026-12-01T00:00:00Z"));
  assert.deepEqual(periodRange("annee", now).from, new Date("2026-01-01T00:00:00Z"));
  assert.deepEqual(periodRange("7j", now).from, new Date("2026-12-01T00:00:00Z"));
  assert.deepEqual(periodRange("mois", now).to, now);
});

test("seules les commandes livrées comptent dans le chiffre d'affaires et le bénéfice", () => {
  const orders: MetricsOrder[] = [
    order({
      status: "livree",
      deliveredAt: new Date("2026-12-06T12:00:00Z"),
      subtotal: 145000,
      items: [{ unitCost: 110000, quantity: 1 }],
    }),
    order({
      status: "livree",
      deliveredAt: new Date("2026-12-07T09:00:00Z"),
      subtotal: 60000,
      items: [{ unitCost: 20000, quantity: 2 }],
    }),
    order({ status: "confirmee", subtotal: 65000, items: [{ unitCost: 50000, quantity: 1 }] }),
    order({ status: "annulee", subtotal: 15000, items: [{ unitCost: 9000, quantity: 1 }] }),
    // Livrée le mois dernier : hors période.
    order({
      status: "livree",
      createdAt: new Date("2026-11-20T10:00:00Z"),
      deliveredAt: new Date("2026-11-25T10:00:00Z"),
      subtotal: 999000,
      items: [{ unitCost: 1, quantity: 1 }],
    }),
  ];
  const expenses = [
    { date: "2026-12-02", category: "publicite" as const, amount: 20000 },
    { date: "2026-12-03", category: "livraison" as const, amount: 5000 },
    { date: "2026-11-30", category: "publicite" as const, amount: 77777 },
  ];

  const d = computeDashboard(orders, expenses, periodRange("mois", now), now);

  assert.equal(d.revenue, 205000);
  assert.equal(d.costOfGoods, 150000);
  assert.equal(d.expensesTotal, 25000);
  assert.deepEqual(d.expensesByCategory, { publicite: 20000, livraison: 5000, autre: 0 });
  assert.equal(d.profit, 30000);
  assert.equal(d.ordersReceived, 4);
  assert.equal(d.deliveredCount, 2);
  assert.equal(d.cancelledCount, 1);
  assert.equal(d.pendingCount, 1);
  // 2 livrées sur 3 commandes traitées (livrées + annulées).
  assert.equal(d.deliveryRate, 67);
  assert.equal(d.averageBasket, 102500);
});

test("aucune vente : pas de division par zéro", () => {
  const d = computeDashboard([], [], periodRange("jour", now), now);
  assert.equal(d.revenue, 0);
  assert.equal(d.deliveryRate, null);
  assert.equal(d.averageBasket, 0);
});

test("ventes des 7 derniers jours, du plus ancien au plus récent", () => {
  const orders = [
    order({ status: "livree", deliveredAt: new Date("2026-12-07T08:00:00Z"), subtotal: 1000 }),
    order({ status: "livree", deliveredAt: new Date("2026-12-07T09:00:00Z"), subtotal: 500 }),
    order({ status: "livree", deliveredAt: new Date("2026-12-01T09:00:00Z"), subtotal: 300 }),
    order({ status: "livree", deliveredAt: new Date("2026-11-30T09:00:00Z"), subtotal: 9999 }),
  ];
  const d = computeDashboard(orders, [], periodRange("mois", now), now);
  assert.equal(d.last7Days.length, 7);
  assert.deepEqual(d.last7Days[0], { day: "2026-12-01", revenue: 300 });
  assert.deepEqual(d.last7Days[6], { day: "2026-12-07", revenue: 1500 });
});
