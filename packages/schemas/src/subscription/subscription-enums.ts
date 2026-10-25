import { z } from "zod";

export const PLAN_CODE = {
	FREE: "free",
	PRO: "pro",
	PRO_ANNUAL: "pro_annual",
} as const;
export type TPlanCode = (typeof PLAN_CODE)[keyof typeof PLAN_CODE];

export const planCodeSchema = z
	.string()
	.min(1)
	.max(40)
	.regex(/^[a-z0-9_]+$/);

export const BILLING_INTERVAL = {
	NONE: "none",
	MONTH: "month",
	YEAR: "year",
} as const;
export type TBillingInterval =
	(typeof BILLING_INTERVAL)[keyof typeof BILLING_INTERVAL];
export const billingIntervalSchema = z.enum(BILLING_INTERVAL);

export const SUBSCRIPTION_STATUS = {
	TRIALING: "trialing",
	ACTIVE: "active",
	PAST_DUE: "past_due",
	CANCELED: "canceled",
	EXPIRED: "expired",
} as const;
export type TSubscriptionStatus =
	(typeof SUBSCRIPTION_STATUS)[keyof typeof SUBSCRIPTION_STATUS];
export const subscriptionStatusSchema = z.enum(SUBSCRIPTION_STATUS);

export const SUBSCRIPTION_EVENT_TYPE = {
	TRIAL_STARTED: "trial_started",
	ACTIVATED: "activated",
	RENEWED: "renewed",
	PAYMENT_FAILED: "payment_failed",
	CANCELED: "canceled",
	RESUMED: "resumed",
	EXPIRED: "expired",
	REVOKED: "revoked",
} as const;
export type TSubscriptionEventType =
	(typeof SUBSCRIPTION_EVENT_TYPE)[keyof typeof SUBSCRIPTION_EVENT_TYPE];
export const subscriptionEventTypeSchema = z.enum(SUBSCRIPTION_EVENT_TYPE);

export const BILLING_PROVIDER = {
	DEVELOPMENT: "development",
} as const;
export type TBillingProvider =
	(typeof BILLING_PROVIDER)[keyof typeof BILLING_PROVIDER];
export const billingProviderSchema = z.enum(BILLING_PROVIDER);

export const CHECKOUT_STATUS = {
	OPEN: "open",
	COMPLETED: "completed",
	FAILED: "failed",
	EXPIRED: "expired",
} as const;
export type TCheckoutStatus =
	(typeof CHECKOUT_STATUS)[keyof typeof CHECKOUT_STATUS];
export const checkoutStatusSchema = z.enum(CHECKOUT_STATUS);

export const CHECKOUT_OUTCOME = {
	SUCCEEDED: "succeeded",
	FAILED: "failed",
} as const;
export type TCheckoutOutcome =
	(typeof CHECKOUT_OUTCOME)[keyof typeof CHECKOUT_OUTCOME];
export const checkoutOutcomeSchema = z.enum(CHECKOUT_OUTCOME);

export const BILLING_EVENT_STATUS = {
	RECEIVED: "received",
	PROCESSED: "processed",
	IGNORED: "ignored",
	FAILED: "failed",
} as const;
export type TBillingEventStatus =
	(typeof BILLING_EVENT_STATUS)[keyof typeof BILLING_EVENT_STATUS];
export const billingEventStatusSchema = z.enum(BILLING_EVENT_STATUS);

export const BILLING_EVENT_TYPE = {
	CHECKOUT_COMPLETED: "checkout.completed",
	CHECKOUT_FAILED: "checkout.failed",
	SUBSCRIPTION_RENEWED: "subscription.renewed",
	PAYMENT_FAILED: "payment.failed",
	SUBSCRIPTION_CANCELED: "subscription.canceled",
	SUBSCRIPTION_REVOKED: "subscription.revoked",
} as const;
export type TBillingEventType =
	(typeof BILLING_EVENT_TYPE)[keyof typeof BILLING_EVENT_TYPE];
export const billingEventTypeSchema = z.enum(BILLING_EVENT_TYPE);
