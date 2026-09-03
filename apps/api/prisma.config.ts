// Prisma 7 config file. In Prisma 6 and earlier, the database URL lived inside
// schema.prisma and .env was loaded automatically. In v7, this file is the one
// place the Prisma CLI looks for: schema location, migrations path, seed
// command, and the database URL. Note the explicit dotenv import — Prisma 7 no
// longer loads .env for you.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // `npx prisma db seed` runs this. In v7 seeding is never automatic —
    // you must run it explicitly after migrating.
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
