import {
	PLAN_CODE,
	SUBSCRIPTION_STATUS,
	type TPlan,
	type TSubscriptionEventType,
	type TSubscriptionStatus,
} from "@app/schemas";
import { planIsPaid } from "#/subscription/domain/plan-catalog.ts";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";

export const SUBSCRIPTION_STATE_NONE = "none";

export const SUBSCRIPTION_TRIGGER = {
	TRIAL_START: "trial_start",
	CHECKOUT_COMPLETED: "checkout_completed",
	RENEWED: "renewed",
	PAYMENT_FAILED: "payment_failed",
	PROVIDER_CANCELED: "provider_canceled",
	REVOKED: "revoked",
	USER_CANCELED: "user_canceled",
	USER_RESUMED: "user_resumed",
	EXPIRED: "expired",
} as const;

export type TSubscriptionTrigger =
	(typeof SUBSCRIPTION_TRIGGER)[keyof typeof SUBSCRIPTION_TRIGGER];

export type TStateKey = TSubscriptionStatus | typeof SUBSCRIPTION_STATE_NONE;

export type TTransitionContext = {
	nowMs: number;
	plan: TPlan | null;
};

export type TPaidTransitionContext = TTransitionContext & { plan: TPlan };

export type TRuleOutcome = {
	eventType: TSubscriptionEventType;
	next: TSubscriptionState;
};

export type TRule = {
	from: readonly TStateKey[];
	allowed: (
		current: TSubscriptionState | null,
		context: TTransitionContext,
	) => boolean;
	apply: (
		current: TSubscriptionState | null,
		context: TTransitionContext,
	) => TRuleOutcome;
};

export const ANY_STATE: readonly TStateKey[] = [
	SUBSCRIPTION_STATE_NONE,
	SUBSCRIPTION_STATUS.TRIALING,
	SUBSCRIPTION_STATUS.ACTIVE,
	SUBSCRIPTION_STATUS.PAST_DUE,
	SUBSCRIPTION_STATUS.CANCELED,
	SUBSCRIPTION_STATUS.EXPIRED,
];

const EMPTY_STATE: TSubscriptionState = {
	planCode: PLAN_CODE.FREE,
	status: SUBSCRIPTION_STATUS.EXPIRED,
	currentPeriodStart: null,
	currentPeriodEnd: null,
	trialEndsAt: null,
	trialUsedAt: null,
	cancelAtPeriodEnd: false,
	canceledAt: null,
	endedAt: null,
};

export const stateOf = (
	current: TSubscriptionState | null,
): TSubscriptionState => current ?? EMPTY_STATE;

export const isFuture = (moment: Date | null, nowMs: number): moment is Date =>
	moment !== null && moment.getTime() > nowMs;

export const isPaidContext = (
	context: TTransitionContext,
): context is TPaidTransitionContext =>
	context.plan !== null && planIsPaid(context.plan);
