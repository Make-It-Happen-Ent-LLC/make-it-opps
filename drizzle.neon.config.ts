import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle/neon",
  schema: "./db/neon-schema.ts",
  dialect: "postgresql",
  strict: true,
  verbose: true,
});
