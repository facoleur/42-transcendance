import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: () =>
      `postgresql://${env("BACKEND_DB_USER")}:${env(
        "BACKEND_DB_PASSWORD"
      )}@${env("DB_HOST")}:${env("DB_PORT")}/${env("BACKEND_DB_DATABASE")}`,
  },
});
