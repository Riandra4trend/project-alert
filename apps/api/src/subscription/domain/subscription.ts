import type {
	TBillingProvider,
	TSubscriptionEventType,
	TSubscriptionStatus,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { TBaseRow } from "#/shared/base-row.ts";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TRowLock } from "#/shared/row-lock.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TSubscriptionState = {
	planCode: string;
	status: TSubscriptionStatus;
	currentPeriodStart: Date | null;
	currentPeriodEnd: Date | null;
	trialEndsAt: Date | null;
	trialUsedAt: Date | null;
	cancelAtPeriodEnd: boolean;
	canceledAt: Date | null;
	endedAt: Date | null;
};

export type TSubscriptionRow = TBaseRow &
	TSubscriptionState & {
		userId: string;
		provider: TBillingProvider;
	};

export const SUBSCRIPTION_CAUSE = {
	USER: "user",
	BILLING: "billing",
	SCHEDULER: "scheduler",
} as const;

export type TSubscriptionCause =
	(typeof SUBSCRIPTION_CAUSE)[keyof typeof SUBSCRIPTION_CAUSE];

export const SUBSCRIPTION_EVENT_METADATA = {
	BILLING_EVENT_ID: "billingEventId",
	PROVIDER_EVENT_ID: "providerEventId",
	CHECKOUT_SESSION_ID: "checkoutSessionId",
	PROVIDER: "provider",
} as const;

export type TSubscriptionEventMetadata = Readonly<
	Record<string, string | number | boolean | null>
>;

export type TSubscriptionEventDraft = {
	subscriptionId: string;
	userId: string;
	type: TSubscriptionEventType;
	fromStatus: TSubscriptionStatus | null;
	toStatus: TSubscriptionStatus;
	cause: TSubscriptionCause;
	metadata: TSubscriptionEventMetadata | null;
};

export type TSubscriptionCount = {
	key: string;
	count: number;
};

export type TSubscriptionAccessCount = {
	planCode: string;
	status: TSubscriptionStatus;
	cancelAtPeriodEnd: boolean;
	count: number;
};

export type TSubscriptionStatsRaw = {
	users: number;
	byStatus: readonly TSubscriptionCount[];
	withAccess: readonly TSubscriptionAccessCount[];
	billingEventsFailed: number;
};

export type TSubscriptionRepo = {
	findByUserId: (
		userId: string,
		lock?: TRowLock,
	) => Effect.Effect<TSubscriptionRow | null, EDatabase>;
	findByUserIds: (
		userIds: readonly string[],
	) => Effect.Effect<readonly TSubscriptionRow[], EDatabase>;
	insert: (
		userId: string,
		state: TSubscriptionState,
		provider: TBillingProvider,
	) => Effect.Effect<TSubscriptionRow | null, EDatabase>;
	update: (
		id: string,
		state: TSubscriptionState,
	) => Effect.Effect<TSubscriptionRow, EDatabase>;
	eventInsert: (
		draft: TSubscriptionEventDraft,
	) => Effect.Effect<void, EDatabase>;
	listLapsed: (
		now: Date,
		graceMs: number,
		limit: number,
	) => Effect.Effect<readonly TSubscriptionRow[], EDatabase>;
	stats: (
		now: Date,
		graceMs: number,
	) => Effect.Effect<TSubscriptionStatsRaw, EDatabase>;
};

export type TSubscriptionRepoId = TServiceId<typeof REPO_TAG.SUBSCRIPTION>;

export const SubscriptionRepo = Context.Service<
	TSubscriptionRepoId,
	TSubscriptionRepo
>(REPO_TAG.SUBSCRIPTION);
