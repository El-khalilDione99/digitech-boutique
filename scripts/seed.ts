/**
 * Remplit une base VIDE avec les 6 produits de départ, pour tester la boutique.
 * Les prix sont des exemples relevés dans les publicités au Sénégal (décembre 2026) :
 * modifiez-les, ainsi que les prix d'achat et le stock, dans /admin/produits.
 */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { databaseUrl, MISSING_DATABASE_MESSAGE } from "../src/db/url";
import { products } from "../src/db/schema";

config({ path: ".env.local" });
config();

const SEED = [
  {
    slug: "smart-tv-43-pouces",
    name: "Smart TV 43 pouces",
    category: "televisions",
    tagline: "Le foot et vos séries en grand",
    benefits: ["Applications YouTube et Netflix intégrées", "Image nette, couleurs vives", "Produit neuf et garanti"],
    price: 120000,
    costPrice: 0,
    stock: 0,
  },
  {
    slug: "cuisiniere-4-feux-avec-four",
    name: "Cuisinière 4 feux avec four",
    category: "cuisine",
    tagline: "Cuisinez pour toute la famille",
    benefits: ["4 feux pour préparer plusieurs plats en même temps", "Four intégré pour les gâteaux, le poulet et les grillades", "Produit neuf et garanti"],
    price: 145000,
    costPrice: 0,
    stock: 0,
  },
  {
    slug: "micro-ondes",
    name: "Micro-ondes",
    category: "cuisine",
    tagline: "Réchauffez vos plats en 2 minutes",
    benefits: ["Réchauffe et décongèle rapidement", "Facile à nettoyer", "Produit neuf et garanti"],
    price: 65000,
    costPrice: 0,
    stock: 0,
  },
  {
    slug: "air-fryer",
    name: "Air fryer",
    category: "petit-electromenager",
    tagline: "Des frites croustillantes presque sans huile",
    benefits: ["Cuisson avec très peu d'huile", "Frites, poulet, poisson, beignets", "Produit neuf et garanti"],
    price: 30000,
    costPrice: 0,
    stock: 0,
  },
  {
    slug: "hachoir-electrique",
    name: "Hachoir électrique",
    category: "petit-electromenager",
    tagline: "Oignons, ail et viande hachés en secondes",
    benefits: ["Hache l'oignon pour 20 personnes en 2 minutes", "Parfait pour la Tabaski", "Produit neuf et garanti"],
    price: 15000,
    costPrice: 0,
    stock: 0,
  },
  {
    slug: "blender",
    name: "Blender",
    category: "petit-electromenager",
    tagline: "Jus de bissap, bouye et smoothies maison",
    benefits: ["Mixe fruits, glace et légumes", "Bol solide et facile à laver", "Produit neuf et garanti"],
    price: 18000,
    costPrice: 0,
    stock: 0,
  },
];

async function main() {
  const url = databaseUrl();
  if (!url) {
    console.error(`\n${MISSING_DATABASE_MESSAGE}\n`);
    process.exit(1);
  }
  const client = postgres(url, { max: 1 });
  const db = drizzle(client);
  const existing = await db.select({ id: products.id }).from(products).limit(1);
  if (existing.length > 0) {
    console.log("La base contient déjà des produits : rien n'a été ajouté.");
  } else {
    // Stock à 0 : les produits s'affichent « Bientôt disponible » jusqu'à ce que vous saisissiez le vrai stock.
    await db.insert(products).values(SEED);
    console.log(`${SEED.length} produits ajoutés. Complétez prix d'achat, stock et photos dans /admin/produits.`);
  }
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
