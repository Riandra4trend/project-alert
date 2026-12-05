import {
	COMPENSATION_PERIOD,
	DATA_QUALITY,
	ELIGIBILITY_SCOPE,
	MATCH_STATUS,
	OPPORTUNITY_STATUS,
	REMOTE_TYPE,
	SENIORITY,
	type TCompensationPeriod,
	type TDataQuality,
	type TEligibilityScope,
	type TMatchStatus,
	type TOpportunityStatus,
	type TOpportunityType,
	type TQualityIssue,
	type TRemoteType,
	type TSeniority,
} from "@app/schemas";
import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	customType,
	doublePrecision,
	index,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { entity } from "./entity.ts";
import { source } from "./source.ts";

const tsvector = customType<{ data: string }>({
	dataType: (): string => "tsvector",
});

const EMPTY_TEXT_ARRAY = sql`'{}'::text[]`;
const EMPTY_JSON = sql`'{}'::jsonb`;
const TZ = { withTimezone: true } as const;

const SEARCH_VECTOR = sql`setweight(to_tsvector('english', coalesce("title", '')), 'A') || setweight(to_tsvector('english', coalesce("organization_name", '')), 'B') || setweight(to_tsvector('english', left(coalesce("description_text", ''), 20000)), 'C')`;

export const opportunity = pgTable(
	"opportunity",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		type: text("type").$type<TOpportunityType>().notNull(),
		sourceId: text("source_id")
			.notNull()
			.references(() => source.id, { onDelete: "restrict" }),
		sourceOpportunityId: text("source_opportunity_id").notNull(),
		canonicalUrl: text("canonical_url").notNull(),
		applyUrl: text("apply_url"),
		title: text("title").notNull(),
		titleNormalized: text("title_normalized").notNull(),
		descriptionRaw: text("description_raw").notNull().default(""),
		descriptionText: text("description_text").notNull().default(""),
		organizationName: text("organization_name"),
		organizationNormalized: text("organization_normalized"),
		publishedAt: timestamp("published_at", TZ),
		firstSeenAt: timestamp("first_seen_at", TZ).notNull().defaultNow(),
		lastSeenAt: timestamp("last_seen_at", TZ).notNull().defaultNow(),
		lastVerifiedAt: timestamp("last_verified_at", TZ).notNull().defaultNow(),
		locationText: text("location_text"),
		countries: text("countries").array().notNull().default(EMPTY_TEXT_ARRAY),
		eligibilityScope: text("eligibility_scope")
			.$type<TEligibilityScope>()
			.notNull()
			.default(ELIGIBILITY_SCOPE.UNKNOWN),
		eligibleCountries: text("eligible_countries")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		eligibleRegions: text("eligible_regions")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		eligibilityText: text("eligibility_text"),
		remoteType: text("remote_type")
			.$type<TRemoteType>()
			.notNull()
			.default(REMOTE_TYPE.UNKNOWN),
		skills: text("skills").array().notNull().default(EMPTY_TEXT_ARRAY),
		tags: text("tags").array().notNull().default(EMPTY_TEXT_ARRAY),
		category: text("category"),
		industry: text("industry"),
		seniority: text("seniority")
			.$type<TSeniority>()
			.notNull()
			.default(SENIORITY.UNKNOWN),
		compensationMin: doublePrecision("compensation_min"),
		compensationMax: doublePrecision("compensation_max"),
		compensationCurrency: text("compensation_currency"),
		compensationPeriod: text("compensation_period")
			.$type<TCompensationPeriod>()
			.notNull()
			.default(COMPENSATION_PERIOD.UNKNOWN),
		compensationText: text("compensation_text"),
		applicationDeadline: timestamp("application_deadline", TZ),
		status: text("status")
			.$type<TOpportunityStatus>()
			.notNull()
			.default(OPPORTUNITY_STATUS.ACTIVE),
		statusChangedAt: timestamp("status_changed_at", TZ).notNull().defaultNow(),
		qualityStatus: text("quality_status")
			.$type<TDataQuality>()
			.notNull()
			.default(DATA_QUALITY.COMPLETE),
		qualityIssues: text("quality_issues")
			.array()
			.$type<TQualityIssue[]>()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		contentHash: text("content_hash").notNull(),
		dedupeKey: text("dedupe_key").notNull(),
		duplicateOfId: uuid("duplicate_of_id").references(
			(): AnyPgColumn => opportunity.id,
			{ onDelete: "set null" },
		),
		hiddenAt: timestamp("hidden_at", TZ),
		organizationEntityId: uuid("organization_entity_id").references(
			() => entity.id,
			{ onDelete: "set null" },
		),
		organizationLinkedAt: timestamp("organization_linked_at", TZ),
		matchStatus: text("match_status")
			.$type<TMatchStatus>()
			.notNull()
			.default(MATCH_STATUS.PENDING),
		sourceMetadata: jsonb("source_metadata")
			.$type<Record<string, unknown>>()
			.notNull()
			.default(EMPTY_JSON),
		searchVector: tsvector("search_vector").generatedAlwaysAs(SEARCH_VECTOR),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex("opportunity_source_external_idx").on(
			table.sourceId,
			table.sourceOpportunityId,
		),
		index("opportunity_type_published_idx").on(table.type, table.publishedAt),
		index("opportunity_first_seen_idx").on(table.firstSeenAt),
		index("opportunity_status_idx").on(table.status),
		index("opportunity_dedupe_key_idx").on(table.dedupeKey),
		index("opportunity_duplicate_of_idx").on(table.duplicateOfId),
		index("opportunity_match_status_idx").on(table.matchStatus),
		index("opportunity_organization_entity_id_idx").on(
			table.organizationEntityId,
		),
		index("opportunity_skills_idx").using("gin", table.skills),
		index("opportunity_search_idx").using("gin", table.searchVector),
	],
);
