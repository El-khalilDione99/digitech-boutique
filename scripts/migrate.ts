import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

config({ path: ".env.local" });
config();

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquant");
  const client = postgres(url, { max: 1 });
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  // La ligne unique de réglages doit toujours exister.
  await client`insert into settings (id) values (1) on conflict (id) do nothing`;
  await client.end();
  console.log("Base de données à jour.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
