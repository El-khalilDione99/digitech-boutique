const NBSP = " ";

/** 145000 → "145 000 FCFA" (espaces insécables : le prix ne se coupe jamais en deux lignes). */
export function formatFCFA(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const grouped = Math.abs(Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${sign}${grouped}${NBSP}FCFA`;
}

/** "Cuisinière 4 feux" → "cuisiniere-4-feux" pour les adresses des pages produits. */
export function slugify(text: string): string {
  const slug = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "produit";
}

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Dakar",
});

export function formatDateTime(d: Date): string {
  return dateFormatter.format(d);
}
