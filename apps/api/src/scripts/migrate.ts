import { fileURLToPath } from "node:url";
import { migrationsRun } from "@app/migrations";
import { env } from "#/platform/config/env.ts";
import { API_SERVICE } from "#/platform/observability/logger.ts";

const MIGRATION_JOURNAL = {
	SCHEMA: "drizzle",
	TABLE: "__drizzle_migrations",
} as const;

await migrationsRun({
	service: API_SERVICE,
	env: env.NODE_ENV,
	migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)),
	databaseUrl: env.DATABASE_URL,
	migrationsSchema: MIGRATION_JOURNAL.SCHEMA,
	migrationsTable: MIGRATION_JOURNAL.TABLE,
});
