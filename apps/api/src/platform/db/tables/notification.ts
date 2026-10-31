import {
	ALERT_FREQUENCY,
	type TAlertFrequency,
	type TDeliveryStatus,
	type TMatchFeedback,
	type TMatchReason,
	type TNotificationChannel,
	type TNotificationKind,
	type TNotificationSkipReason,
	type TNotificationStatus,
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
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { opportunity } from "./opportunity.ts";

const TZ = { withTimezone: true } as const;
const EMPTY_TEXT_ARRAY = sql`'{}'::text[]`;

export const NOTIFICATION_DEFAULT = {
	DIGEST_HOUR: 8,
	DIGEST_WEEKDAY: 1,
	TIMEZONE: "UTC",
	DAILY_CAP: 20,
} as const;

export const opportunityMatch = pgTable(
	"opportunity_match",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		opportunityId: uuid("opportunity_id")
			.notNull()
			.references(() => opportunity.id, { onDelete: "cascade" }),
		score: integer("score").notNull(),
		reasons: jsonb("reasons").$type<TMatchReason[]>().notNull(),
		missingSkills: text("missing_skills")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		scoringVersion: integer("scoring_version").notNull(),
		feedback: text("feedback").$type<TMatchFeedback>(),
		feedbackAt: timestamp("feedback_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex("opportunity_match_user_opportunity_idx").on(
			table.userId,
			table.opportunityId,
		),
		index("opportunity_match_user_created_idx").on(
			table.userId,
			table.createdAt,
		),
		index("opportunity_match_opportunity_idx").on(table.opportunityId),
	],
);

export const notificationPreference = pgTable("notification_preference", {
	userId: text("user_id")
		.primaryKey()
		.references(() => user.id, { onDelete: "cascade" }),
	emailEnabled: boolean("email_enabled").notNull().default(true),
	frequency: text("frequency")
		.$type<TAlertFrequency>()
		.notNull()
		.default(ALERT_FREQUENCY.DAILY),
	digestHour: integer("digest_hour")
		.notNull()
		.default(NOTIFICATION_DEFAULT.DIGEST_HOUR),
	digestWeekday: integer("digest_weekday")
		.notNull()
		.default(NOTIFICATION_DEFAULT.DIGEST_WEEKDAY),
	timezone: text("timezone").notNull().default(NOTIFICATION_DEFAULT.TIMEZONE),
	pausedUntil: timestamp("paused_until", TZ),
	dailyCap: integer("daily_cap")
		.notNull()
		.default(NOTIFICATION_DEFAULT.DAILY_CAP),
	unsubscribeToken: text("unsubscribe_token").notNull().unique(),
	lastDigestAt: timestamp("last_digest_at", TZ),
	createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
});

export const notificationDelivery = pgTable(
	"notification_delivery",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		channel: text("channel").$type<TNotificationChannel>().notNull(),
		kind: text("kind").$type<TNotificationKind>().notNull(),
		status: text("status").$type<TDeliveryStatus>().notNull(),
		attempt: integer("attempt").notNull(),
		notificationCount: integer("notification_count").notNull(),
		providerMessageId: text("provider_message_id"),
		error: text("error"),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("notification_delivery_created_idx").on(table.createdAt),
		index("notification_delivery_user_idx").on(table.userId, table.createdAt),
	],
);

export const notification = pgTable(
	"notification",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		opportunityId: uuid("opportunity_id")
			.notNull()
			.references(() => opportunity.id, { onDelete: "cascade" }),
		matchId: uuid("match_id").references(() => opportunityMatch.id, {
			onDelete: "set null",
		}),
		channel: text("channel").$type<TNotificationChannel>().notNull(),
		kind: text("kind").$type<TNotificationKind>().notNull(),
		status: text("status").$type<TNotificationStatus>().notNull(),
		skipReason: text("skip_reason").$type<TNotificationSkipReason>(),
		idempotencyKey: text("idempotency_key").notNull().unique(),
		attempts: integer("attempts").notNull().default(0),
		lastError: text("last_error"),
		deliveryId: uuid("delivery_id").references(() => notificationDelivery.id, {
			onDelete: "set null",
		}),
		sentAt: timestamp("sent_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", TZ).notNull().defaultNow(),
	},
	(table) => [
		index("notification_status_created_idx").on(table.status, table.createdAt),
		index("notification_user_created_idx").on(table.userId, table.createdAt),
	],
);
