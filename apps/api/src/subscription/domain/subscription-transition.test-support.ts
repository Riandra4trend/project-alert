import {
	PLAN_CODE,
	SUBSCRIPTION_STATUS,
	type TPlan,
	type TSubscriptionStatus,
} from "@app/schemas";
import { PLAN_CATALOG } from "#/subscription/domain/plan-catalog.ts";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";
import {
	subscriptionTransition,
	type TSubscriptionTransition,
} from "#/subscription/domain/subscription-transition.ts";
import type { TSubscriptionTrigger } from "#/subscription/domain/subscription-trigger.ts";

export const NOW_MS = Date.UTC(2026, 0, 31, 12, 0, 0);
const DAY_MS = 86_400_000;

export const at = (days: number): Date => new Date(NOW_MS + days * DAY_MS);
export const PRO = PLAN_CATALOG[PLAN_CODE.PRO];
export const ANNUAL = PLAN_CATALOG[PLAN_CODE.PRO_ANNUAL];
export const FREE = PLAN_CATALOG[PLAN_CODE.FREE];

export const stateOf = (
	status: TSubscriptionStatus,
	dates: Partial<TSubscriptionState> = {},
): TSubscriptionState => ({
	planCode: PLAN_CODE.PRO,
	status,
	currentPeriodStart: at(-10),
	currentPeriodEnd: at(20),
	trialEndsAt: null,
	trialUsedAt: null,
	cancelAtPeriodEnd: false,
	canceledAt: null,
	endedAt: null,
	...dates,
});

export const ACTIVE = stateOf(SUBSCRIPTION_STATUS.ACTIVE);
export const TRIAL = stateOf(SUBSCRIPTION_STATUS.TRIALING, {
	currentPeriodStart: null,
	currentPeriodEnd: null,
	trialEndsAt: at(3),
	trialUsedAt: at(-4),
});
export const EXPIRED = stateOf(SUBSCRIPTION_STATUS.EXPIRED, {
	currentPeriodEnd: at(-5),
	endedAt: at(-5),
});
export const CANCELED = stateOf(SUBSCRIPTION_STATUS.CANCELED, {
	cancelAtPeriodEnd: true,
	canceledAt: at(-1),
});
export const PAST_DUE = stateOf(SUBSCRIPTION_STATUS.PAST_DUE, {
	currentPeriodEnd: at(-1),
});

export const transitionApply = (
	current: TSubscriptionState | null,
	trigger: TSubscriptionTrigger,
	plan: TPlan = PRO,
): TSubscriptionTransition | null =>
	subscriptionTransition(current, trigger, { nowMs: NOW_MS, plan });
