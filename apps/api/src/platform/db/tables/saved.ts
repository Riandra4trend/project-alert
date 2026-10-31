import type { TOpportunityFilters } from "@app/schemas";
import {
	index,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { opportunity } from "./opportunity.ts";

export const savedOpportunity = pgTable(
	"saved_opportunity",
	{
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		opportunityId: uuid("opportunity_id")
			.notNull()
			.references(() => opportunity.id, { onDelete: "cascade" }),
		note: text("note"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		primaryKey({ columns: [table.userId, table.opportunityId] }),
		index("saved_opportunity_user_created_idx").on(
			table.userId,
			table.createdAt,
		),
	],
);

export const savedSearch = pgTable(
	"saved_search",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		filters: jsonb("filters").$type<TOpportunityFilters>().notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [index("saved_search_user_idx").on(table.userId)],
);
