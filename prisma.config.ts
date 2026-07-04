// Fieldwork — Prisma config (Prisma 7)
// CLI commands (migrate, studio, db push) read the datasource URL from here.
// The RUNTIME client + libSQL driver adapter is wired separately in app/lib/prisma.ts.
//
// Local dev:   DATABASE_URL="file:./prisma/dev.db"
// Turso host:  DATABASE_URL="libsql://<your-db>.turso.io"  (+ TURSO_AUTH_TOKEN)
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
