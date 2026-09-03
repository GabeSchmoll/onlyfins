// One shared PrismaClient for the whole API.
// Prisma 7 requires a "driver adapter" — the actual Postgres driver (node-pg)
// wrapped so Prisma can use it. In Prisma 6 this was hidden inside a Rust binary.
import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
