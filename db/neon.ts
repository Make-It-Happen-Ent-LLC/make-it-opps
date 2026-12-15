import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./neon-schema.ts";
import { resolveNeonConnectionString } from "./neon-connection.ts";

type NeonDb = ReturnType<typeof drizzle<typeof schema>>;
let singleton: { client: ReturnType<typeof postgres>; db: NeonDb } | undefined;

/** Server-side only. Preview resolves exclusively through the dedicated Neon integration. */
export function getNeonDb(): NeonDb {
  if (singleton) return singleton.db;
  const connectionString = resolveNeonConnectionString();
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured for DJ YS Neon Postgres");
  }
  if (!/^postgres(ql)?:\/\//.test(connectionString)) {
    throw new Error("DATABASE_URL must use a PostgreSQL connection URL");
  }
  // Neon supports transaction-pooler connections. Disable prepared statements.
  const client = postgres(connectionString, {
    max: 3,
    prepare: false,
    idle_timeout: 10,
    connect_timeout: 10,
    ssl: "require",
  });
  const db = drizzle(client, { schema });
  singleton = { client, db };
  return db;
}
