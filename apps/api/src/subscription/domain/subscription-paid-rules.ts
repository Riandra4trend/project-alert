import {
	PLAN_CODE,
	SUBSCRIPTION_EVENT_TYPE,
	SUBSCRIPTION_STATUS,
	type TPlan,
} from "@app/schemas";
import { FREE_PLAN } from "#/subscription/domain/plan-catalog.ts";
import {
	daysAdded,
	periodEndOf,
	subscriptionHasAccess,
} from "#/subscription/domain/subscription-access.ts";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";
import {
	ANY_STATE,
	isFuture,
	isPaidContext,
	stateOf,
	SUBSCRIPTION_TRIGGER,
	type TRule,
	type TRuleOutcome,
	type TTransitionContext,
} from "#/subscription/domain/subscription-trigger.ts";

const planOf = (context: TTransitionContext): TPlan =>
	context.plan ?? FREE_PLAN;

const paidPeriod = (
	current: TSubscriptionState | null,
	context: TTransitionContext,
	extendFrom: Date | null,
): TSubscriptionState => {
	const state = stateOf(current);
	const now = new Date(context.nowMs);
	const extending = isFuture(extendFrom, context.nowMs);
	const plan = planOf(context);

	return {
		...state,
		planCode: plan.code,
		status: SUBSCRIPTION_STATUS.ACTIVE,
		currentPeriodStart: extending ? (state.currentPeriodStart ?? now) : now,
		currentPeriodEnd: periodEndOf(extending ? extendFrom : now, plan.interval),
		trialEndsAt: null,
		cancelAtPeriodEnd: false,
		canceledAt: null,
		endedAt: null,
	};
};

export const PAID_RULES: Readonly<
	Record<
		| typeof SUBSCRIPTION_TRIGGER.TRIAL_START
		| typeof SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED
		| typeof SUBSCRIPTION_TRIGGER.RENEWED,
		TRule
	>
> = {
	[SUBSCRIPTION_TRIGGER.TRIAL_START]: {
		from: ANY_STATE,
		allowed: (current, context): boolean =>
			isPaidContext(context) &&
			context.plan.trialDays > 0 &&
			(current === null ||
				(current.trialUsedAt === null &&
					!subscriptionHasAccess(current, context.nowMs))),
		apply: (current, context): TRuleOutcome => ({
			eventType: SUBSCRIPTION_EVENT_TYPE.TRIAL_STARTED,
			next: {
				...stateOf(current),
				planCode: planOf(context).code,
				status: SUBSCRIPTION_STATUS.TRIALING,
				currentPeriodStart: null,
				currentPeriodEnd: null,
				trialEndsAt: daysAdded(context.nowMs, planOf(context).trialDays),
				trialUsedAt: new Date(context.nowMs),
				cancelAtPeriodEnd: false,
				canceledAt: null,
				endedAt: null,
			},
		}),
	},
	[SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED]: {
		from: ANY_STATE,
		allowed: (_current, context): boolean =>
			isPaidContext(context) && context.plan.code !== PLAN_CODE.FREE,
		apply: (current, context): TRuleOutcome => {
			const extendFrom =
				current?.status === SUBSCRIPTION_STATUS.ACTIVE
					? current.currentPeriodEnd
					: null;
			return {
				eventType: isFuture(extendFrom, context.nowMs)
					? SUBSCRIPTION_EVENT_TYPE.RENEWED
					: SUBSCRIPTION_EVENT_TYPE.ACTIVATED,
				next: paidPeriod(current, context, extendFrom),
			};
		},
	},
	[SUBSCRIPTION_TRIGGER.RENEWED]: {
		from: [SUBSCRIPTION_STATUS.ACTIVE, SUBSCRIPTION_STATUS.PAST_DUE],
		allowed: (current, context): boolean =>
			isPaidContext(context) &&
			current !== null &&
			current.currentPeriodStart !== null,
		apply: (current, context): TRuleOutcome => ({
			eventType: SUBSCRIPTION_EVENT_TYPE.RENEWED,
			next: paidPeriod(current, context, stateOf(current).currentPeriodEnd),
		}),
	},
};
