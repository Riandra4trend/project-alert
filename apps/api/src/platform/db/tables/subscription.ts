import type {
	TBillingInterval,
	TBillingProvider,
	TEntitlements,
	TSubscriptionEventType,
	TSubscriptionStatus,
} from "@app/schemas";
import {
	boolean,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";

const TZ = { withTimezone: true } as const;

export const plan = pgTable("plan", {
	code: text("code").primaryKey(),
	name: text("name").notNull(),
	description: text("description").notNull().default(""),
	priceCents: integer("price_cents").notNull().default(0),
	currency: text("currency").notNull(),
	interval: text("interval").$type<TBillingInterval>().notNull(),
	trialDays: integer("trial_days").notNull().default(0),
	entitlements: jsonb("entitlements").$type<TEntitlements>().notNull(),
	active: boolean("active").notNull().default(true),
	sortOrder: integer("sort_order").notNull().default(0),
	createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
});

export const subscription = pgTable(
	"subscription",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.unique()
			.references(() => user.id, { onDelete: "cascade" }),
		planCode: text("plan_code")
			.notNull()
			.references(() => plan.code),
		status: text("status").$type<TSubscriptionStatus>().notNull(),
		provider: text("provider").$type<TBillingProvider>().notNull(),
		providerCustomerId: text("provider_customer_id"),
		providerSubscriptionId: text("provider_subscription_id"),
		currentPeriodStart: timestamp("current_period_start", TZ),
		currentPeriodEnd: timestamp("current_period_end", TZ),
		trialEndsAt: timestamp("trial_ends_at", TZ),
		trialUsedAt: timestamp("trial_used_at", TZ),
		cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
		canceledAt: timestamp("canceled_at", TZ),
		endedAt: timestamp("ended_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("subscription_status_period_idx").on(
			table.status,
			table.currentPeriodEnd,
		),
		uniqueIndex("subscription_provider_ref_idx").on(
			table.provider,
			table.providerSubscriptionId,
		),
	],
);

export const subscriptionEvent = pgTable(
	"subscription_event",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		subscriptionId: uuid("subscription_id")
			.notNull()
			.references(() => subscription.id, { onDelete: "cascade" }),
		userId: text("user_id").notNull(),
		type: text("type").$type<TSubscriptionEventType>().notNull(),
		fromStatus: text("from_status").$type<TSubscriptionStatus>(),
		toStatus: text("to_status").$type<TSubscriptionStatus>().notNull(),
		cause: text("cause").notNull(),
		metadata: jsonb("metadata").$type<Record<string, unknown>>(),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("subscription_event_subscription_idx").on(
			table.subscriptionId,
			table.createdAt,
		),
	],
);
