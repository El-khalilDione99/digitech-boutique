import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSenegalPhone } from "./phone";

test("accepte les écritures courantes d'un numéro mobile", () => {
  for (const input of ["77 123 45 67", "771234567", "+221 77 123 45 67", "00221771234567", "77-123-45-67", " 77.123.45.67 "]) {
    const r = normalizeSenegalPhone(input);
    assert.equal(r.ok, true, input);
    if (r.ok) {
      assert.equal(r.e164, "+221771234567");
      assert.equal(r.display, "77 123 45 67");
    }
  }
});

test("accepte tous les opérateurs mobiles et le fixe", () => {
  for (const prefix of ["70", "71", "72", "75", "76", "77", "78", "33"]) {
    assert.equal(normalizeSenegalPhone(`${prefix}1234567`).ok, true, prefix);
  }
});

test("refuse les numéros invalides", () => {
  for (const input of ["", "12345", "7712345678", "791234567", "abcdefghi", "+33612345678"]) {
    assert.equal(normalizeSenegalPhone(input).ok, false, input);
  }
});
