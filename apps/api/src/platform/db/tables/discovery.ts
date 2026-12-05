import {
	MONITOR_FREQUENCY,
	RESULT_STATUS,
	SEARCH_STATE,
	SEARCH_STATUS,
	type TDiscoveryAction,
	type TDiscoveryCriteria,
	type TDiscoveryReason,
	type TMonitorFrequency,
	type TPlaybook,
	type TResultStatus,
	type TResultTier,
	type TSearchState,
	type TSearchStatus,
	type TSubjectKind,
} from "@app/schemas";
import { sql } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { collectionQuery } from "./collection.ts";
import { entity } from "./entity.ts";
import { opportunity } from "./opportunity.ts";

const EMPTY_JSON_ARRAY = sql`'[]'::jsonb`;
const TZ = { withTimezone: true } as const;

export const discoverySearch = pgTable(
	"discovery_search",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		playbook: text("playbook").$type<TPlaybook>().notNull(),
		instruction: text("instruction"),
		criteria: jsonb("criteria").$type<TDiscoveryCriteria>().notNull(),
		monitor: text("monitor")
			.$type<TMonitorFrequency>()
			.notNull()
			.default(MONITOR_FREQUENCY.OFF),
		alertsEnabled: boolean("alerts_enabled").notNull().default(false),
		status: text("status")
			.$type<TSearchStatus>()
			.notNull()
			.default(SEARCH_STATUS.ACTIVE),
		state: text("state")
			.$type<TSearchState>()
			.notNull()
			.default(SEARCH_STATE.IDLE),
		lastRunAt: timestamp("last_run_at", TZ),
		nextRunAt: timestamp("next_run_at", TZ),
		evaluatedAt: timestamp("evaluated_at", TZ),
		lastAlertedAt: timestamp("last_alerted_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("discovery_search_user_id_idx").on(table.userId),
		index("discovery_search_status_monitor_next_run_at_idx").on(
			table.status,
			table.monitor,
			table.nextRunAt,
		),
	],
);

export const discoverySearchQuery = pgTable(
	"discovery_search_query",
	{
		searchId: uuid("search_id")
			.notNull()
			.references(() => discoverySearch.id, { onDelete: "cascade" }),
		queryId: uuid("query_id")
			.notNull()
			.references(() => collectionQuery.id, { onDelete: "cascade" }),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		primaryKey({ columns: [table.searchId, table.queryId] }),
		index("discovery_search_query_query_id_idx").on(table.queryId),
	],
);

export const discoveryResult = pgTable(
	"discovery_result",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		searchId: uuid("search_id")
			.notNull()
			.references(() => discoverySearch.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		subjectKind: text("subject_kind").$type<TSubjectKind>().notNull(),
		entityId: uuid("entity_id").references(() => entity.id, {
			onDelete: "cascade",
		}),
		opportunityId: uuid("opportunity_id").references(() => opportunity.id, {
			onDelete: "cascade",
		}),
		score: integer("score").notNull(),
		tier: text("tier").$type<TResultTier>().notNull(),
		reasons: jsonb("reasons")
			.$type<TDiscoveryReason[]>()
			.notNull()
			.default(EMPTY_JSON_ARRAY),
		actions: jsonb("actions")
			.$type<TDiscoveryAction[]>()
			.notNull()
			.default(EMPTY_JSON_ARRAY),
		status: text("status")
			.$type<TResultStatus>()
			.notNull()
			.default(RESULT_STATUS.NEW),
		notes: text("notes"),
		scoringVersion: integer("scoring_version").notNull(),
		firstFoundAt: timestamp("first_found_at", TZ).notNull().defaultNow(),
		scoredAt: timestamp("scored_at", TZ).notNull().defaultNow(),
		statusChangedAt: timestamp("status_changed_at", TZ),
		seenAt: timestamp("seen_at", TZ),
		alertedAt: timestamp("alerted_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex("discovery_result_search_id_entity_id_idx").on(
			table.searchId,
			table.entityId,
		),
		uniqueIndex("discovery_result_search_id_opportunity_id_idx").on(
			table.searchId,
			table.opportunityId,
		),
		index("discovery_result_user_id_status_score_idx").on(
			table.userId,
			table.status,
			table.score,
		),
		index("discovery_result_search_id_score_idx").on(
			table.searchId,
			table.score,
		),
		index("discovery_result_entity_id_idx").on(table.entityId),
		index("discovery_result_opportunity_id_idx").on(table.opportunityId),
	],
);
