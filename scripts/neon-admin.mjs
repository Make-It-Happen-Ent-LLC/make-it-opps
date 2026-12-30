// Admin/migration runner (owner connection, build-time only).
// Usage: DATABASE_URL=... node scripts/neon-admin.mjs <sql-file> [...]
// Values come from env; never print connection strings.
import { Pool } from "@neondatabase/serverless";
import fs from "node:fs";
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL env required (name only)"); process.exit(2); }
const pool = new Pool({ connectionString: url });
pool.on("error", () => undefined); // idle ws close
try {
  for (const f of process.argv.slice(2)) {
    await pool.query(fs.readFileSync(f, "utf8"));
    console.log("applied", f);
  }
} finally { await pool.end().catch(() => undefined); }
