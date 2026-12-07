export type PhoneResult =
  | { ok: true; e164: string; display: string }
  | { ok: false };

/** Préfixes valides au Sénégal : mobiles (70, 71, 72, 75, 76, 77, 78) et fixe (33). */
const VALID_PREFIXES = new Set(["70", "71", "72", "75", "76", "77", "78", "33"]);

/**
 * Accepte un numéro sénégalais tapé n'importe comment ("77 123 45 67",
 * "+221771234567", "00221 77…") et le renvoie au format international.
 */
export function normalizeSenegalPhone(input: string): PhoneResult {
  let digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return { ok: false };
  if (digits.startsWith("00221")) digits = digits.slice(5);
  else if (digits.startsWith("221") && digits.length === 12) digits = digits.slice(3);

  if (digits.length !== 9 || !VALID_PREFIXES.has(digits.slice(0, 2))) {
    return { ok: false };
  }
  return { ok: true, e164: `+221${digits}`, display: formatLocal(digits) };
}

function formatLocal(d: string): string {
  return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)}`;
}

/** "+221771234567" → "77 123 45 67" pour l'affichage. */
export function displayPhone(e164: string): string {
  const r = normalizeSenegalPhone(e164);
  return r.ok ? r.display : e164;
}
