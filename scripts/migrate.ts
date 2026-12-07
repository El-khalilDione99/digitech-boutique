import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { databaseUrl, MISSING_DATABASE_MESSAGE } from "../src/db/url";

config({ path: ".env.local" });
config();

async function main() {
  const url = databaseUrl();
  if (!url) {
    console.error(`\n${MISSING_DATABASE_MESSAGE}\n`);
    process.exit(1);
  }
  const client = postgres(url, { max: 1, onnotice: () => {} });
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
