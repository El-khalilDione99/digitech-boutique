import { z } from "zod";
import { CATEGORIES, CITIES, MAX_QUANTITY } from "./catalog";
import { normalizeSenegalPhone } from "./phone";

const cleanText = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max, `${max} caractères maximum.`));

const optionalText = (max: number) =>
  z.preprocess((v) => (v == null ? "" : v), cleanText(max));

/** Champ numérique de formulaire : "145 000" → 145000. */
const amount = (label: string) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v.replace(/[\s  ]/g, "") : v),
    z.coerce
      .number({ error: `${label} : entrez un nombre.` })
      .int(`${label} : nombre entier sans virgule.`)
      .min(0, `${label} ne peut pas être négatif.`)
      .max(100_000_000, `${label} : montant trop élevé.`),
  );

const optionalAmount = (label: string) =>
  z.preprocess((v) => (v === "" || v == null ? null : v), amount(label).nullable());

export const phoneSchema = z.string().transform((v, ctx) => {
  const r = normalizeSenegalPhone(v);
  if (!r.ok) {
    ctx.addIssue({ code: "custom", message: "Entrez un numéro sénégalais valide, par exemple 77 123 45 67." });
    return z.NEVER;
  }
  return r.e164;
});

export const orderFormSchema = z.object({
  name: cleanText(80).pipe(z.string().min(2, "Entrez votre nom complet.")),
  phone: phoneSchema,
  city: z.enum(CITIES, { error: "Choisissez votre ville." }),
  quantity: z.coerce
    .number()
    .int()
    .min(1, "Quantité minimum : 1.")
    .max(MAX_QUANTITY, `Quantité maximum : ${MAX_QUANTITY}.`),
});

const categoryKeys = CATEGORIES.map((c) => c.key) as [string, ...string[]];

export const productFormSchema = z
  .object({
    name: cleanText(120).pipe(z.string().min(2, "Le nom est obligatoire.")),
    category: z.enum(categoryKeys, { error: "Choisissez une catégorie." }),
    tagline: optionalText(80),
    benefit1: optionalText(120),
    benefit2: optionalText(120),
    benefit3: optionalText(120),
    description: z.preprocess((v) => (v == null ? "" : String(v).trim()), z.string().max(3000)),
    price: amount("Le prix de vente").pipe(z.number().min(1, "Le prix de vente est obligatoire.")),
    compareAtPrice: optionalAmount("L'ancien prix"),
    costPrice: amount("Le prix d'achat"),
    stock: amount("Le stock"),
    visible: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
  })
  .refine((p) => p.compareAtPrice == null || p.compareAtPrice > p.price, {
    message: "L'ancien prix doit être plus élevé que le prix de vente (sinon laissez-le vide).",
    path: ["compareAtPrice"],
  })
  .transform(({ benefit1, benefit2, benefit3, ...rest }) => ({
    ...rest,
    benefits: [benefit1, benefit2, benefit3].filter((b) => b.length > 0),
  }));

export const expenseFormSchema = z.object({
  date: z.iso.date({ error: "Date invalide." }),
  category: z.enum(["publicite", "livraison", "autre"], { error: "Choisissez un type de dépense." }),
  label: optionalText(120),
  amount: amount("Le montant").pipe(z.number().min(1, "Le montant est obligatoire.")),
});

export const settingsFormSchema = z.object({
  shopPhone: z.preprocess(
    (v) => (v == null ? "" : v),
    z.string().transform((v, ctx) => {
      if (v.trim() === "") return "";
      const r = normalizeSenegalPhone(v);
      if (!r.ok) {
        ctx.addIssue({ code: "custom", message: "Numéro sénégalais invalide." });
        return z.NEVER;
      }
      return r.e164;
    }),
  ),
  deliveryFeeDakar: amount("Les frais Dakar"),
  deliveryFeeRegions: amount("Les frais régions"),
});

/** Transforme les erreurs zod en { champ: premier message } pour l'affichage. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
