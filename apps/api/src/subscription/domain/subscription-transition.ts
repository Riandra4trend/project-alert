import { A } from "@mobily/ts-belt";
import type { TSubscriptionEventType, TSubscriptionStatus } from "@app/schemas";
import { LIFECYCLE_RULES } from "#/subscription/domain/subscription-lifecycle-rules.ts";
import { PAID_RULES } from "#/subscription/domain/subscription-paid-rules.ts";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";
import {
	SUBSCRIPTION_STATE_NONE,
	type TRule,
	type TStateKey,
	type TSubscriptionTrigger,
	type TTransitionContext,
} from "#/subscription/domain/subscription-trigger.ts";

export type TSubscriptionTransition = {
	eventType: TSubscriptionEventType;
	fromStatus: TSubscriptionStatus | null;
	next: TSubscriptionState;
};

const RULES: Readonly<Record<TSubscriptionTrigger, TRule>> = {
	...PAID_RULES,
	...LIFECYCLE_RULES,
};

export const subscriptionTransition = (
	current: TSubscriptionState | null,
	trigger: TSubscriptionTrigger,
	context: TTransitionContext,
): TSubscriptionTransition | null => {
	const rule = RULES[trigger];
	const key: TStateKey = current?.status ?? SUBSCRIPTION_STATE_NONE;
	const legal = A.includes(rule.from, key) && rule.allowed(current, context);

	return legal
		? { ...rule.apply(current, context), fromStatus: current?.status ?? null }
		: null;
};
