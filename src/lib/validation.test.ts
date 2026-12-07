import { test } from "node:test";
import assert from "node:assert/strict";
import { orderFormSchema, productFormSchema } from "./validation";

test("commande valide : téléphone normalisé, nom nettoyé", () => {
  const r = orderFormSchema.safeParse({ name: "  Aminata  Diop ", phone: "77 123 45 67", city: "Thiès", quantity: "2" });
  assert.equal(r.success, true);
  if (r.success) {
    assert.equal(r.data.name, "Aminata Diop");
    assert.equal(r.data.phone, "+221771234567");
    assert.equal(r.data.quantity, 2);
  }
});

test("commande invalide : messages en français", () => {
  const r = orderFormSchema.safeParse({ name: "A", phone: "123", city: "Paris", quantity: "0" });
  assert.equal(r.success, false);
  if (!r.success) {
    const fields = r.error.flatten().fieldErrors;
    assert.ok(fields.name?.[0]);
    assert.match(fields.phone?.[0] ?? "", /numéro/i);
    assert.ok(fields.city?.[0]);
    assert.ok(fields.quantity?.[0]);
  }
});

test("produit : champs numériques et avantages", () => {
  const r = productFormSchema.safeParse({
    name: "Air fryer",
    category: "petit-electromenager",
    tagline: "",
    benefit1: "Cuisson sans huile",
    benefit2: "",
    benefit3: "  Facile à nettoyer ",
    description: "",
    price: "30000",
    compareAtPrice: "",
    costPrice: "21000",
    stock: "10",
    visible: "on",
  });
  assert.equal(r.success, true);
  if (r.success) {
    assert.equal(r.data.price, 30000);
    assert.equal(r.data.compareAtPrice, null);
    assert.deepEqual(r.data.benefits, ["Cuisson sans huile", "Facile à nettoyer"]);
    assert.equal(r.data.visible, true);
  }
});

test("produit : l'ancien prix doit être plus élevé que le prix", () => {
  const r = productFormSchema.safeParse({
    name: "Air fryer", category: "cuisine", price: "30000", compareAtPrice: "25000", costPrice: "0", stock: "1",
  });
  assert.equal(r.success, false);
});
