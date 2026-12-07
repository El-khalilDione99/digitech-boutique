import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Db = PostgresJsDatabase<typeof schema>;

// En développement, Next recharge les modules : on garde une seule connexion.
const globalForDb = globalThis as unknown as { __db?: Db };

function createDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL manquant : ajoutez l'adresse de votre base PostgreSQL dans .env.local (voir .env.example).",
    );
  }
  // `prepare: false` est requis par les poolers en mode transaction (Supabase, Neon pooler).
  const client = postgres(url, { max: 5, prepare: false });
  return drizzle(client, { schema });
}

/** Connexion créée à la première requête, pour que `next build` n'en ait pas besoin. */
export function getDb(): Db {
  if (!globalForDb.__db) globalForDb.__db = createDb();
  return globalForDb.__db;
}

export { schema };
