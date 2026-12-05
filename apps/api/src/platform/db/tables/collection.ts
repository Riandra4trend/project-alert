import {
	RUN_STATUS,
	type TCollectionQueryParams,
	type TRunStatus,
} from "@app/schemas";
import {
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { source, sourceRun } from "./source.ts";

const TZ = { withTimezone: true } as const;

export const collectionQuery = pgTable(
	"collection_query",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		sourceId: text("source_id")
			.notNull()
			.references(() => source.id, { onDelete: "cascade" }),
		fingerprint: text("fingerprint").notNull().unique(),
		params: jsonb("params").$type<TCollectionQueryParams>().notNull(),
		status: text("status")
			.$type<TRunStatus>()
			.notNull()
			.default(RUN_STATUS.QUEUED),
		runId: uuid("run_id").references(() => sourceRun.id, {
			onDelete: "set null",
		}),
		requestCount: integer("request_count").notNull().default(1),
		resultCount: integer("result_count").notNull().default(0),
		lastRequestedAt: timestamp("last_requested_at", TZ).notNull().defaultNow(),
		collectedAt: timestamp("collected_at", TZ),
		freshUntil: timestamp("fresh_until", TZ),
		errorMessage: text("error_message"),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("collection_query_status_updated_at_idx").on(
			table.status,
			table.updatedAt,
		),
		index("collection_query_source_id_idx").on(table.sourceId),
	],
);
