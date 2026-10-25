import {
	BILLING_EVENT_STATUS,
	CHECKOUT_STATUS,
	type TBillingEventStatus,
	type TBillingProvider,
	type TCheckoutStatus,
} from "@app/schemas";
import {
	index,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { plan } from "./subscription.ts";

const TZ = { withTimezone: true } as const;

export const billingEvent = pgTable(
	"billing_event",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		provider: text("provider").$type<TBillingProvider>().notNull(),
		eventId: text("event_id").notNull(),
		type: text("type").notNull(),
		payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
		status: text("status")
			.$type<TBillingEventStatus>()
			.notNull()
			.default(BILLING_EVENT_STATUS.RECEIVED),
		error: text("error"),
		receivedAt: timestamp("received_at", TZ).notNull().defaultNow(),
		processedAt: timestamp("processed_at", TZ),
	},
	(table) => [
		uniqueIndex("billing_event_provider_event_idx").on(
			table.provider,
			table.eventId,
		),
		index("billing_event_status_idx").on(table.status),
	],
);

export const checkoutSession = pgTable(
	"checkout_session",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		planCode: text("plan_code")
			.notNull()
			.references(() => plan.code),
		provider: text("provider").$type<TBillingProvider>().notNull(),
		status: text("status")
			.$type<TCheckoutStatus>()
			.notNull()
			.default(CHECKOUT_STATUS.OPEN),
		providerSessionId: text("provider_session_id"),
		expiresAt: timestamp("expires_at", TZ).notNull(),
		completedAt: timestamp("completed_at", TZ),
		createdAt: timestamp("created_at", TZ).notNull().defaultNow(),
	},
	(table) => [index("checkout_session_user_idx").on(table.userId)],
);
