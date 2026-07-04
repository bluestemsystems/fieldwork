import "server-only";

import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

// One Prisma client for the whole app, reused across hot reloads in dev.
// The libSQL adapter is what lets the SAME code talk to either a local
// SQLite file or a hosted Turso database, decided purely by env vars.
//
//   Local:  DATABASE_URL="file:./prisma/dev.db"
//   Turso:  DATABASE_URL="libsql://<db>.turso.io"  + TURSO_AUTH_TOKEN

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env and set it."
  );
}

// authToken is only needed for remote Turso; harmless (undefined) for local files.
const adapter = new PrismaLibSql({
  url: databaseUrl,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
