import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allowedTransitions,
  computeTotals,
  deliveryFeeFor,
  planTransition,
} from "./orders";

const fees = { deliveryFeeDakar: 2000, deliveryFeeRegions: 5000 };

test("frais de livraison : zone Dakar et régions", () => {
  assert.equal(deliveryFeeFor("Dakar", fees), 2000);
  assert.equal(deliveryFeeFor("Pikine / Guédiawaye", fees), 2000);
  assert.equal(deliveryFeeFor("Rufisque", fees), 2000);
  assert.equal(deliveryFeeFor("Thiès", fees), 5000);
  assert.equal(deliveryFeeFor("Autre ville", fees), 5000);
});

test("totaux : sous-total + livraison", () => {
  const t = computeTotals([{ unitPrice: 145000, quantity: 1 }, { unitPrice: 30000, quantity: 2 }], 2000);
  assert.deepEqual(t, { subtotal: 205000, deliveryFee: 2000, total: 207000 });
});

test("transitions autorisées", () => {
  assert.deepEqual(allowedTransitions("nouvelle"), ["confirmee", "annulee"]);
  assert.deepEqual(allowedTransitions("confirmee"), ["livree", "annulee", "nouvelle"]);
  assert.deepEqual(allowedTransitions("livree"), ["confirmee"]);
  assert.deepEqual(allowedTransitions("annulee"), ["nouvelle"]);
});

test("une transition interdite est refusée", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  assert.equal(planTransition("nouvelle", "livree", now).ok, false);
  assert.equal(planTransition("annulee", "livree", now).ok, false);
});

test("livrer retire le stock et date la livraison", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const p = planTransition("confirmee", "livree", now);
  assert.equal(p.ok, true);
  if (p.ok) {
    assert.equal(p.stockDirection, -1);
    assert.equal(p.patch.deliveredAt, now);
    assert.equal(p.patch.status, "livree");
  }
});

test("annuler une livraison remet le stock et efface la date", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const p = planTransition("livree", "confirmee", now);
  assert.equal(p.ok, true);
  if (p.ok) {
    assert.equal(p.stockDirection, 1);
    assert.equal(p.patch.deliveredAt, null);
  }
});

test("confirmer ou annuler ne touche pas au stock", () => {
  const now = new Date();
  for (const [from, to] of [["nouvelle", "confirmee"], ["nouvelle", "annulee"], ["annulee", "nouvelle"]] as const) {
    const p = planTransition(from, to, now);
    assert.equal(p.ok, true);
    if (p.ok) assert.equal(p.stockDirection, 0);
  }
});
