import { describe, expect, it } from "vitest";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";
import {
	ACTIVE,
	at,
	CANCELED,
	EXPIRED,
	FREE,
	TRIAL,
	transitionApply,
} from "#/subscription/domain/subscription-transition.test-support.ts";
import {
	SUBSCRIPTION_TRIGGER,
	type TSubscriptionTrigger,
} from "#/subscription/domain/subscription-trigger.ts";

type TIllegalCase = readonly [
	string,
	TSubscriptionState | null,
	TSubscriptionTrigger,
];

const ILLEGAL: readonly TIllegalCase[] = [
	[
		"a second trial",
		{ ...EXPIRED, trialUsedAt: at(-40) },
		SUBSCRIPTION_TRIGGER.TRIAL_START,
	],
	["a trial while active", ACTIVE, SUBSCRIPTION_TRIGGER.TRIAL_START],
	["a renewal of a trial", TRIAL, SUBSCRIPTION_TRIGGER.RENEWED],
	[
		"a renewal of an expired subscription",
		EXPIRED,
		SUBSCRIPTION_TRIGGER.RENEWED,
	],
	["a renewal of nothing", null, SUBSCRIPTION_TRIGGER.RENEWED],
	[
		"a payment failure while canceled",
		CANCELED,
		SUBSCRIPTION_TRIGGER.PAYMENT_FAILED,
	],
	[
		"a provider cancel of a trial",
		TRIAL,
		SUBSCRIPTION_TRIGGER.PROVIDER_CANCELED,
	],
	[
		"a revocation of an expired subscription",
		EXPIRED,
		SUBSCRIPTION_TRIGGER.REVOKED,
	],
	[
		"a user cancel of an expired subscription",
		EXPIRED,
		SUBSCRIPTION_TRIGGER.USER_CANCELED,
	],
	["a cancel of nothing", null, SUBSCRIPTION_TRIGGER.USER_CANCELED],
	[
		"a resume after the period ended",
		{ ...CANCELED, currentPeriodEnd: at(-1) },
		SUBSCRIPTION_TRIGGER.USER_RESUMED,
	],
	[
		"a resume of an active subscription",
		ACTIVE,
		SUBSCRIPTION_TRIGGER.USER_RESUMED,
	],
	[
		"an expiry of an expired subscription",
		EXPIRED,
		SUBSCRIPTION_TRIGGER.EXPIRED,
	],
];

describe("subscriptionTransition illegal moves", () => {
	it.each(ILLEGAL)("rejects %s", (_name, current, trigger): void => {
		expect(transitionApply(current, trigger)).toBeNull();
	});

	it("refuses to sell or trial the free plan", (): void => {
		expect(
			transitionApply(null, SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED, FREE),
		).toBeNull();
		expect(
			transitionApply(null, SUBSCRIPTION_TRIGGER.TRIAL_START, FREE),
		).toBeNull();
	});
});
