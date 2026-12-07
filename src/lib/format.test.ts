import { test } from "node:test";
import assert from "node:assert/strict";
import { formatFCFA, slugify } from "./format";

test("format des prix en FCFA", () => {
  assert.equal(formatFCFA(145000), "145 000 FCFA");
  assert.equal(formatFCFA(0), "0 FCFA");
  assert.equal(formatFCFA(1250000), "1 250 000 FCFA");
  assert.equal(formatFCFA(-5000), "-5 000 FCFA");
});

test("slug lisible sans accents", () => {
  assert.equal(slugify("Cuisinière 4 feux avec four"), "cuisiniere-4-feux-avec-four");
  assert.equal(slugify("  Smart TV 43\" — Écran  "), "smart-tv-43-ecran");
  assert.equal(slugify("!!!"), "produit");
});
