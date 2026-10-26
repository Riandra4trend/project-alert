import {
	BILLING_EVENT_TYPE,
	BILLING_PROVIDER,
	PLAN_CODE,
	SUBSCRIPTION_EVENT_TYPE,
	SUBSCRIPTION_STATUS,
	type TBillingEventType,
	type TPlanCode,
	type TSubscriptionEventType,
	type TSubscriptionStatus,
} from "@app/schemas";
import type { subscription } from "#/platform/db/tables/subscription.ts";
import {
	DEMO_MS,
	DEMO_REFERENCE_PREFIX,
} from "#/scripts/demo/demo-constants.ts";
import {
	SUBSCRIPTION_CAUSE,
	type TSubscriptionCause,
} from "#/subscription/domain/subscription.ts";

export type TDemoSubscriptionRow = Omit<
	typeof subscription.$inferInsert,
	"userId"
>;

export type TDemoSubscriptionEvent = {
	type: TSubscriptionEventType;
	from: TSubscriptionStatus | null;
	to: TSubscriptionStatus;
	cause: TSubscriptionCause;
	at: Date;
	billing: TBillingEventType | null;
};

export type TDemoSubscriptionPlan = {
	row: TDemoSubscriptionRow | null;
	events: readonly TDemoSubscriptionEvent[];
};

export const DEMO_DAY_OFFSET = {
	PRO_START: -12,
	PRO_END: 18,
	ANNUAL_START: -40,
	ANNUAL_END: 325,
	TRIAL_START: -2,
	TRIAL_END: 5,
	CANCELED_START: -21,
	CANCELED_END: 9,
	CANCELED_AT: -3,
	PAST_DUE_START: -31,
	PAST_DUE_END: -1,
	EXPIRED_START: -40,
	EXPIRED_AT: -33,
} as const;

const CUSTOMER_REFERENCE = "cus-";
const SUBSCRIPTION_REFERENCE = "sub-";

export const dayOffset = (now: Date, days: number): Date =>
	new Date(now.getTime() + days * DEMO_MS.DAY);

export const paidRow = (
	planCode: TPlanCode,
	reference: string,
	start: Date,
	end: Date,
): TDemoSubscriptionRow => ({
	planCode,
	status: SUBSCRIPTION_STATUS.ACTIVE,
	provider: BILLING_PROVIDER.DEVELOPMENT,
	providerCustomerId: `${DEMO_REFERENCE_PREFIX}${CUSTOMER_REFERENCE}${reference}`,
	providerSubscriptionId: `${DEMO_REFERENCE_PREFIX}${SUBSCRIPTION_REFERENCE}${reference}`,
	currentPeriodStart: start,
	currentPeriodEnd: end,
	createdAt: start,
});

export const trialRow = (
	start: Date,
	trialEnd: Date,
): TDemoSubscriptionRow => ({
	planCode: PLAN_CODE.PRO,
	status: SUBSCRIPTION_STATUS.TRIALING,
	provider: BILLING_PROVIDER.DEVELOPMENT,
	currentPeriodStart: start,
	trialEndsAt: trialEnd,
	trialUsedAt: start,
	createdAt: start,
});

export const eventOf = (
	type: TSubscriptionEventType,
	from: TSubscriptionStatus | null,
	to: TSubscriptionStatus,
	cause: TSubscriptionCause,
	at: Date,
	billing: TBillingEventType | null,
): TDemoSubscriptionEvent => ({ type, from, to, cause, at, billing });

export const activated = (at: Date): TDemoSubscriptionEvent =>
	eventOf(
		SUBSCRIPTION_EVENT_TYPE.ACTIVATED,
		null,
		SUBSCRIPTION_STATUS.ACTIVE,
		SUBSCRIPTION_CAUSE.BILLING,
		at,
		BILLING_EVENT_TYPE.CHECKOUT_COMPLETED,
	);

export const trialStarted = (at: Date): TDemoSubscriptionEvent =>
	eventOf(
		SUBSCRIPTION_EVENT_TYPE.TRIAL_STARTED,
		null,
		SUBSCRIPTION_STATUS.TRIALING,
		SUBSCRIPTION_CAUSE.USER,
		at,
		null,
	);

export const paidPlanOf = (
	planCode: TPlanCode,
	reference: string,
	start: Date,
	end: Date,
): TDemoSubscriptionPlan => ({
	row: paidRow(planCode, reference, start, end),
	events: [activated(start)],
});
