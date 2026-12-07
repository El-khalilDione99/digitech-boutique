/**
 * Adresse de la base PostgreSQL.
 * Selon l'intégration Vercel utilisée (Neon, Supabase, Prisma Postgres…),
 * la variable s'appelle DATABASE_URL ou POSTGRES_URL : on accepte les deux.
 */
export function databaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

export const MISSING_DATABASE_MESSAGE = [
  "Aucune base de données configurée (variable DATABASE_URL ou POSTGRES_URL absente).",
  "Sur Vercel : ouvrez le projet › Storage › Create Database › Neon (Postgres), reliez-la au projet",
  "pour les environnements Production et Preview, puis relancez le déploiement (Deployments › Redeploy).",
  "En local : copiez .env.example en .env.local et renseignez DATABASE_URL.",
].join("\n");
