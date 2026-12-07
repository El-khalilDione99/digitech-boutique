/** Catégories de la boutique. La clé est stockée en base, le libellé est affiché. */
export const CATEGORIES = [
  { key: "cuisine", label: "Cuisine" },
  { key: "televisions", label: "Télévisions" },
  { key: "petit-electromenager", label: "Petit électroménager" },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

export function categoryLabel(key: string): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

export function isCategory(key: string): key is CategoryKey {
  return CATEGORIES.some((c) => c.key === key);
}

/** Villes proposées dans le formulaire. Les trois premières sont facturées au tarif Dakar. */
export const CITIES = [
  "Dakar",
  "Pikine / Guédiawaye",
  "Rufisque",
  "Thiès",
  "Mbour",
  "Touba",
  "Kaolack",
  "Saint-Louis",
  "Ziguinchor",
  "Autre ville",
] as const;

export const DAKAR_ZONE: ReadonlySet<string> = new Set(["Dakar", "Pikine / Guédiawaye", "Rufisque"]);

export const MAX_QUANTITY = 10;
