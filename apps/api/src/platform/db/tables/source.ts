import {
	COLLECTION_MODE,
	RUN_STATUS,
	SOURCE_STATUS,
	SUBJECT_KIND,
	type TAccessMethod,
	type TOpportunityType,
	type TRunErrorKind,
	type TRunStatus,
	type TRunTrigger,
	type TSourceCapabilities,
	type TSourceCategory,
	type TSourceStatus,
} from "@app/schemas";
import { sql } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const SOURCE_DEFAULT = {
	INTERVAL_MINUTES: 360,
	MAX_PAGES: 5,
	MAX_RECORDS: 500,
	CONCURRENCY: 1,
	RATE_LIMIT_PER_MINUTE: 10,
	TIMEOUT_MS: 20_000,
	FAILURE_THRESHOLD: 5,
} as const;

export const SOURCE_DEFAULT_CAPABILITIES: TSourceCapabilities = {
	mode: COLLECTION_MODE.SCHEDULE,
	produces: [SUBJECT_KIND.POSTING],
	queryParams: [],
	freshnessHours: 24,
	retentionDays: null,
};

const EMPTY_TEXT_ARRAY = sql`'{}'::text[]`;
const EMPTY_JSON = sql`'{}'::jsonb`;

export const source = pgTable(
	"source",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		category: text("category").$type<TSourceCategory>().notNull(),
		opportunityTypes: text("opportunity_types")
			.array()
			.$type<TOpportunityType[]>()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		websiteUrl: text("website_url").notNull(),
		listingUrl: text("listing_url"),
		termsUrl: text("terms_url"),
		accessMethod: text("access_method").$type<TAccessMethod>().notNull(),
		adapter: text("adapter").notNull(),
		attribution: text("attribution"),
		enabled: boolean("enabled").notNull().default(false),
		status: text("status")
			.$type<TSourceStatus>()
			.notNull()
			.default(SOURCE_STATUS.ACTIVE),
		intervalMinutes: integer("interval_minutes")
			.notNull()
			.default(SOURCE_DEFAULT.INTERVAL_MINUTES),
		maxPages: integer("max_pages").notNull().default(SOURCE_DEFAULT.MAX_PAGES),
		maxRecords: integer("max_records")
			.notNull()
			.default(SOURCE_DEFAULT.MAX_RECORDS),
		concurrency: integer("concurrency")
			.notNull()
			.default(SOURCE_DEFAULT.CONCURRENCY),
		rateLimitPerMinute: integer("rate_limit_per_minute")
			.notNull()
			.default(SOURCE_DEFAULT.RATE_LIMIT_PER_MINUTE),
		timeoutMs: integer("timeout_ms")
			.notNull()
			.default(SOURCE_DEFAULT.TIMEOUT_MS),
		failureThreshold: integer("failure_threshold")
			.notNull()
			.default(SOURCE_DEFAULT.FAILURE_THRESHOLD),
		config: jsonb("config")
			.$type<Record<string, unknown>>()
			.notNull()
			.default(EMPTY_JSON),
		capabilities: jsonb("capabilities")
			.$type<TSourceCapabilities>()
			.notNull()
			.default(SOURCE_DEFAULT_CAPABILITIES),
		consecutiveFailures: integer("consecutive_failures").notNull().default(0),
		lastRunAt: timestamp("last_run_at", { withTimezone: true }),
		lastSuccessAt: timestamp("last_success_at", { withTimezone: true }),
		lastError: text("last_error"),
		nextRunAt: timestamp("next_run_at", { withTimezone: true }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("source_due_idx").on(table.enabled, table.status, table.nextRunAt),
	],
);

export const sourceRun = pgTable(
	"source_run",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		sourceId: text("source_id")
			.notNull()
			.references(() => source.id, { onDelete: "cascade" }),
		trigger: text("trigger").$type<TRunTrigger>().notNull(),
		triggeredBy: text("triggered_by"),
		status: text("status")
			.$type<TRunStatus>()
			.notNull()
			.default(RUN_STATUS.QUEUED),
		startedAt: timestamp("started_at", { withTimezone: true }),
		finishedAt: timestamp("finished_at", { withTimezone: true }),
		durationMs: integer("duration_ms"),
		pagesFetched: integer("pages_fetched").notNull().default(0),
		requestsMade: integer("requests_made").notNull().default(0),
		itemsSeen: integer("items_seen").notNull().default(0),
		itemsCreated: integer("items_created").notNull().default(0),
		itemsUpdated: integer("items_updated").notNull().default(0),
		itemsUnchanged: integer("items_unchanged").notNull().default(0),
		itemsInvalid: integer("items_invalid").notNull().default(0),
		errorKind: text("error_kind").$type<TRunErrorKind>(),
		errorMessage: text("error_message"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("source_run_source_created_idx").on(table.sourceId, table.createdAt),
		index("source_run_status_idx").on(table.status),
		index("source_run_created_idx").on(table.createdAt),
	],
);
