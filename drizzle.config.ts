import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Locally, settings come from `.env.local` (refreshed with `pnpm env:pull`).
// On Vercel they are already in the environment.
loadEnvConfig(process.cwd());

// Migrations take locks and run in transactions, so they use the direct
// (unpooled) connection. The app itself uses the pooled one.
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Run `pnpm env:pull` to fetch it from Vercel.");
}

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
});
