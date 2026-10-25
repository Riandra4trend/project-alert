import {
	ALERT_FREQUENCY,
	BILLING_INTERVAL,
	NOTIFICATION_CHANNEL,
	PLAN_CODE,
	type TEntitlements,
	type TPlan,
	type TSubscriptionSummary,
} from "@app/schemas";
import { D } from "@mobily/ts-belt";

export const PRO_ENTITLEMENTS: TEntitlements = {
	alerts: true,
	instantAlerts: true,
	alertFrequencies: [ALERT_FREQUENCY.INSTANT, ALERT_FREQUENCY.DAILY],
	channels: [NOTIFICATION_CHANNEL.EMAIL],
	maxSavedOpportunities: null,
	maxSavedSearches: 10,
	listingDelayHours: 0,
	matchExplanations: true,
	dailyAlertCap: 20,
};

export const FREE_ENTITLEMENTS: TEntitlements = {
	alerts: false,
	instantAlerts: false,
	alertFrequencies: [],
	channels: [],
	maxSavedOpportunities: 0,
	maxSavedSearches: 0,
	listingDelayHours: 24,
	matchExplanations: false,
	dailyAlertCap: 0,
};

export const FREE_PLAN: TPlan = {
	code: PLAN_CODE.FREE,
	name: "Free",
	description: "Free plan",
	priceCents: 0,
	currency: "USD",
	interval: BILLING_INTERVAL.NONE,
	trialDays: 0,
	entitlements: FREE_ENTITLEMENTS,
	active: true,
	sortOrder: 0,
};

export const PRO_PLAN: TPlan = {
	code: PLAN_CODE.PRO,
	name: "Pro",
	description: "Pro plan",
	priceCents: 1900,
	currency: "USD",
	interval: BILLING_INTERVAL.MONTH,
	trialDays: 14,
	entitlements: PRO_ENTITLEMENTS,
	active: true,
	sortOrder: 1,
};

export const ANNUAL_PLAN: TPlan = D.merge(PRO_PLAN, {
	code: PLAN_CODE.PRO_ANNUAL,
	name: "Pro annual",
	priceCents: 19050,
	interval: BILLING_INTERVAL.YEAR,
	trialDays: 0,
	sortOrder: 2,
});

export const FREE_SUMMARY: TSubscriptionSummary = {
	planCode: PLAN_CODE.FREE,
	planName: "Free",
	status: null,
	provider: null,
	currentPeriodEnd: null,
	trialEndsAt: null,
	cancelAtPeriodEnd: false,
	trialAvailable: true,
	entitlements: FREE_ENTITLEMENTS,
};

export const summaryWith = (
	patch: Partial<TSubscriptionSummary>,
): TSubscriptionSummary => D.merge(FREE_SUMMARY, patch);
