import type {
	TBusinessCategory,
	TCountryCode,
	TEntityKind,
	TIdentifierScheme,
	TIndustry,
	TSignalValues,
} from "@app/schemas";
import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	customType,
	doublePrecision,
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
import { source } from "./source.ts";

const tsvector = customType<{ data: string }>({
	dataType: (): string => "tsvector",
});

const EMPTY_TEXT_ARRAY = sql`'{}'::text[]`;
const EMPTY_JSON = sql`'{}'::jsonb`;
const TZ = { withTimezone: true } as const;

const SEARCH_VECTOR = sql`setweight(to_tsvector('english', coalesce("name", '')), 'A') || setweight(to_tsvector('english', left(coalesce("description_text", ''), 20000)), 'C')`;

export const entity = pgTable(
	"entity",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		kind: text("kind").$type<TEntityKind>().notNull(),
		name: text("name").notNull(),
		nameNormalized: text("name_normalized").notNull(),
		summary: text("summary"),
		descriptionText: text("description_text").notNull().default(""),
		websiteUrl: text("website_url"),
		domain: text("domain"),
		phone: text("phone"),
		email: text("email"),
		address: text("address"),
		locality: text("locality"),
		region: text("region"),
		postalCode: text("postal_code"),
		country: text("country").$type<TCountryCode>(),
		latitude: doublePrecision("latitude"),
		longitude: doublePrecision("longitude"),
		categories: text("categories")
			.array()
			.$type<TBusinessCategory[]>()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		industry: text("industry").$type<TIndustry>(),
		signals: jsonb("signals").$type<TSignalValues>().notNull().default(EMPTY_JSON),
		sourceIds: text("source_ids").array().notNull().default(EMPTY_TEXT_ARRAY),
		observationCount: integer("observation_count").notNull().default(0),
		firstSeenAt: timestamp("first_seen_at", TZ).notNull().defaultNow(),
		lastSeenAt: timestamp("last_seen_at", TZ).notNull().defaultNow(),
		enrichedAt: timestamp("enriched_at", TZ),
		mergedIntoId: uuid("merged_into_id").references(
			(): AnyPgColumn => entity.id,
			{ onDelete: "set null" },
		),
		hiddenAt: timestamp("hidden_at", TZ),
		searchVector: tsvector("search_vector").generatedAlwaysAs(SEARCH_VECTOR),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("entity_kind_updated_at_idx").on(table.kind, table.updatedAt),
		index("entity_domain_idx").on(table.domain),
		index("entity_name_normalized_idx").on(table.nameNormalized),
		index("entity_country_locality_idx").on(table.country, table.locality),
		index("entity_categories_idx").using("gin", table.categories),
		index("entity_search_vector_idx").using("gin", table.searchVector),
		index("entity_merged_into_id_idx").on(table.mergedIntoId),
		index("entity_latitude_longitude_idx").on(table.latitude, table.longitude),
	],
);

export const entityIdentifier = pgTable(
	"entity_identifier",
	{
		entityId: uuid("entity_id")
			.notNull()
			.references(() => entity.id, { onDelete: "cascade" }),
		scheme: text("scheme").$type<TIdentifierScheme>().notNull(),
		value: text("value").notNull(),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		primaryKey({ columns: [table.scheme, table.value] }),
		index("entity_identifier_entity_id_idx").on(table.entityId),
	],
);

export const entityObservation = pgTable(
	"entity_observation",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		entityId: uuid("entity_id")
			.notNull()
			.references(() => entity.id, { onDelete: "cascade" }),
		sourceId: text("source_id")
			.notNull()
			.references(() => source.id, { onDelete: "restrict" }),
		sourceRecordId: text("source_record_id").notNull(),
		url: text("url"),
		attributes: jsonb("attributes")
			.$type<Record<string, unknown>>()
			.notNull()
			.default(EMPTY_JSON),
		signals: jsonb("signals").$type<TSignalValues>().notNull().default(EMPTY_JSON),
		contentHash: text("content_hash").notNull(),
		firstSeenAt: timestamp("first_seen_at", TZ).notNull().defaultNow(),
		lastSeenAt: timestamp("last_seen_at", TZ).notNull().defaultNow(),
		expiresAt: timestamp("expires_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex("entity_observation_source_id_source_record_id_idx").on(
			table.sourceId,
			table.sourceRecordId,
		),
		index("entity_observation_entity_id_idx").on(table.entityId),
		index("entity_observation_expires_at_idx").on(table.expiresAt),
	],
);
