import { z } from "zod";
import { CURRENCY_CODE_LENGTH } from "../opportunity/opportunity.ts";
import {
	alertFrequencySchema,
	notificationChannelSchema,
} from "../notification/notification-enums.ts";
import {
	billingIntervalSchema,
	billingProviderSchema,
	checkoutOutcomeSchema,
	planCodeSchema,
	subscriptionStatusSchema,
} from "./subscription-enums.ts";

const dateTimeSchema = z.iso.datetime();

export const entitlementsSchema = z.object({
	alerts: z.boolean(),
	instantAlerts: z.boolean(),
	alertFrequencies: z.array(alertFrequencySchema),
	channels: z.array(notificationChannelSchema),
	maxSavedOpportunities: z.number().int().min(0).nullable(),
	maxSavedSearches: z.number().int().min(0),
	listingDelayHours: z.number().int().min(0),
	matchExplanations: z.boolean(),
	dailyAlertCap: z.number().int().min(0),
	discoverySearches: z.number().int().min(0),
	discoveryMonitoring: z.boolean(),
	discoveryResults: z.number().int().min(0),
});
export type TEntitlements = z.infer<typeof entitlementsSchema>;

export const planSchema = z.object({
	code: planCodeSchema,
	name: z.string(),
	description: z.string(),
	priceCents: z.number().int().min(0),
	currency: z.string().length(CURRENCY_CODE_LENGTH),
	interval: billingIntervalSchema,
	trialDays: z.number().int().min(0),
	entitlements: entitlementsSchema,
	active: z.boolean(),
	sortOrder: z.number().int(),
});
export type TPlan = z.infer<typeof planSchema>;

export const planListSchema = z.object({ items: z.array(planSchema) });
export type TPlanList = z.infer<typeof planListSchema>;

export const subscriptionSummarySchema = z.object({
	planCode: planCodeSchema,
	planName: z.string(),
	status: subscriptionStatusSchema.nullable(),
	provider: billingProviderSchema.nullable(),
	currentPeriodEnd: dateTimeSchema.nullable(),
	trialEndsAt: dateTimeSchema.nullable(),
	cancelAtPeriodEnd: z.boolean(),
	trialAvailable: z.boolean(),
	entitlements: entitlementsSchema,
});
export type TSubscriptionSummary = z.infer<typeof subscriptionSummarySchema>;

export const subscriptionTrialInputSchema = z.object({
	planCode: planCodeSchema,
});
export type TSubscriptionTrialInput = z.infer<
	typeof subscriptionTrialInputSchema
>;

export const checkoutCreateInputSchema = z.object({ planCode: planCodeSchema });
export type TCheckoutCreateInput = z.infer<typeof checkoutCreateInputSchema>;

export const checkoutSessionSchema = z.object({
	sessionId: z.uuid(),
	checkoutUrl: z.string().min(1),
	provider: billingProviderSchema,
});
export type TCheckoutSession = z.infer<typeof checkoutSessionSchema>;

export const checkoutCompleteInputSchema = z.object({
	sessionId: z.uuid(),
	outcome: checkoutOutcomeSchema,
});
export type TCheckoutCompleteInput = z.infer<
	typeof checkoutCompleteInputSchema
>;

export const planUpdateInputSchema = z.object({
	code: planCodeSchema,
	name: z.string().min(1).max(60).optional(),
	description: z.string().max(300).optional(),
	priceCents: z.number().int().min(0).optional(),
	trialDays: z.number().int().min(0).max(60).optional(),
	active: z.boolean().optional(),
	entitlements: entitlementsSchema.optional(),
});
export type TPlanUpdateInput = z.infer<typeof planUpdateInputSchema>;

const countSchema = z.object({
	key: z.string(),
	count: z.number().int().min(0),
});

export const subscriptionStatsSchema = z.object({
	users: z.number().int().min(0),
	byStatus: z.array(countSchema),
	byPlan: z.array(countSchema),
	activePaid: z.number().int().min(0),
	trialing: z.number().int().min(0),
	monthlyRecurringCents: z.number().int().min(0),
	currency: z.string().length(CURRENCY_CODE_LENGTH),
	billingEventsFailed: z.number().int().min(0),
});
export type TSubscriptionStats = z.infer<typeof subscriptionStatsSchema>;
