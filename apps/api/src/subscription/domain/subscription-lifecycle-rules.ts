import { SUBSCRIPTION_EVENT_TYPE, SUBSCRIPTION_STATUS } from "@app/schemas";
import { subscriptionHasAccess } from "#/subscription/domain/subscription-access.ts";
import {
	isFuture,
	stateOf,
	SUBSCRIPTION_TRIGGER,
	type TRule,
	type TRuleOutcome,
	type TSubscriptionTrigger,
} from "#/subscription/domain/subscription-trigger.ts";

const S = SUBSCRIPTION_STATUS;

const always = (): boolean => true;

export const LIFECYCLE_RULES: Readonly<
	Record<
		Exclude<
			TSubscriptionTrigger,
			| typeof SUBSCRIPTION_TRIGGER.TRIAL_START
			| typeof SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED
			| typeof SUBSCRIPTION_TRIGGER.RENEWED
		>,
		TRule
	>
> = {
	[SUBSCRIPTION_TRIGGER.PAYMENT_FAILED]: {
		from: [S.ACTIVE, S.PAST_DUE],
		allowed: always,
		apply: (current): TRuleOutcome => ({
			eventType: SUBSCRIPTION_EVENT_TYPE.PAYMENT_FAILED,
			next: { ...stateOf(current), status: S.PAST_DUE },
		}),
	},
	[SUBSCRIPTION_TRIGGER.PROVIDER_CANCELED]: {
		from: [S.ACTIVE, S.PAST_DUE],
		allowed: always,
		apply: (current, context): TRuleOutcome => ({
			eventType: SUBSCRIPTION_EVENT_TYPE.CANCELED,
			next: {
				...stateOf(current),
				status: S.CANCELED,
				cancelAtPeriodEnd: true,
				canceledAt: new Date(context.nowMs),
			},
		}),
	},
	[SUBSCRIPTION_TRIGGER.REVOKED]: {
		from: [S.ACTIVE, S.PAST_DUE, S.CANCELED],
		allowed: always,
		apply: (current, context): TRuleOutcome => ({
			eventType: SUBSCRIPTION_EVENT_TYPE.REVOKED,
			next: {
				...stateOf(current),
				status: S.EXPIRED,
				currentPeriodEnd: new Date(context.nowMs),
				cancelAtPeriodEnd: false,
				endedAt: new Date(context.nowMs),
			},
		}),
	},
	[SUBSCRIPTION_TRIGGER.USER_CANCELED]: {
		from: [S.TRIALING, S.ACTIVE, S.PAST_DUE],
		allowed: (current, context): boolean =>
			current !== null && subscriptionHasAccess(current, context.nowMs),
		apply: (current, context): TRuleOutcome => {
			const state = stateOf(current);
			return {
				eventType: SUBSCRIPTION_EVENT_TYPE.CANCELED,
				next: {
					...state,
					status: S.CANCELED,
					currentPeriodEnd:
						state.status === S.TRIALING
							? state.trialEndsAt
							: state.currentPeriodEnd,
					cancelAtPeriodEnd: true,
					canceledAt: new Date(context.nowMs),
				},
			};
		},
	},
	[SUBSCRIPTION_TRIGGER.USER_RESUMED]: {
		from: [S.CANCELED],
		allowed: (current, context): boolean =>
			current?.cancelAtPeriodEnd === true &&
			isFuture(current.currentPeriodEnd, context.nowMs),
		apply: (current): TRuleOutcome => {
			const state = stateOf(current);
			const wasTrial = state.currentPeriodStart === null;
			return {
				eventType: SUBSCRIPTION_EVENT_TYPE.RESUMED,
				next: {
					...state,
					status: wasTrial ? S.TRIALING : S.ACTIVE,
					currentPeriodEnd: wasTrial ? null : state.currentPeriodEnd,
					cancelAtPeriodEnd: false,
					canceledAt: null,
				},
			};
		},
	},
	[SUBSCRIPTION_TRIGGER.EXPIRED]: {
		from: [S.TRIALING, S.ACTIVE, S.PAST_DUE, S.CANCELED],
		allowed: (current, context): boolean =>
			current !== null && !subscriptionHasAccess(current, context.nowMs),
		apply: (current, context): TRuleOutcome => ({
			eventType: SUBSCRIPTION_EVENT_TYPE.EXPIRED,
			next: {
				...stateOf(current),
				status: S.EXPIRED,
				cancelAtPeriodEnd: false,
				endedAt: new Date(context.nowMs),
			},
		}),
	},
};
