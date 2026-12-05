import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import { A, D } from "@mobily/ts-belt";
import {
	ALERT_FREQUENCY,
	BILLING_INTERVAL,
	CURRENCY,
	NOTIFICATION_CHANNEL,
	PLAN_CODE,
	type TEntitlements,
	type TPlan,
	type TPlanCode,
} from "@app/schemas";

const FREE_ENTITLEMENTS: TEntitlements = {
	alerts: false,
	instantAlerts: false,
	alertFrequencies: [],
	channels: [],
	maxSavedOpportunities: 10,
	maxSavedSearches: 1,
	listingDelayHours: 24,
	matchExplanations: false,
	dailyAlertCap: 0,
	discoverySearches: 2,
	discoveryMonitoring: false,
	discoveryResults: 50,
};

const PRO_ENTITLEMENTS: TEntitlements = {
	alerts: true,
	instantAlerts: true,
	alertFrequencies: [
		ALERT_FREQUENCY.INSTANT,
		ALERT_FREQUENCY.DAILY,
		ALERT_FREQUENCY.WEEKLY,
	],
	channels: [NOTIFICATION_CHANNEL.EMAIL],
	maxSavedOpportunities: null,
	maxSavedSearches: 10,
	listingDelayHours: 0,
	matchExplanations: true,
	dailyAlertCap: 50,
	discoverySearches: 25,
	discoveryMonitoring: true,
	discoveryResults: 1_000,
};

export const PLAN_CATALOG: Readonly<Record<TPlanCode, TPlan>> = {
	[PLAN_CODE.FREE]: {
		code: PLAN_CODE.FREE,
		name: SUBSCRIPTION_MESSAGE.PLAN_FREE_NAME,
		description: SUBSCRIPTION_MESSAGE.PLAN_FREE_DESCRIPTION,
		priceCents: 0,
		currency: CURRENCY.USD,
		interval: BILLING_INTERVAL.NONE,
		trialDays: 0,
		entitlements: FREE_ENTITLEMENTS,
		active: true,
		sortOrder: 0,
	},
	[PLAN_CODE.PRO]: {
		code: PLAN_CODE.PRO,
		name: SUBSCRIPTION_MESSAGE.PLAN_PRO_NAME,
		description: SUBSCRIPTION_MESSAGE.PLAN_PRO_DESCRIPTION,
		priceCents: 1_200,
		currency: CURRENCY.USD,
		interval: BILLING_INTERVAL.MONTH,
		trialDays: 7,
		entitlements: PRO_ENTITLEMENTS,
		active: true,
		sortOrder: 1,
	},
	[PLAN_CODE.PRO_ANNUAL]: {
		code: PLAN_CODE.PRO_ANNUAL,
		name: SUBSCRIPTION_MESSAGE.PLAN_PRO_ANNUAL_NAME,
		description: SUBSCRIPTION_MESSAGE.PLAN_PRO_ANNUAL_DESCRIPTION,
		priceCents: 12_000,
		currency: CURRENCY.USD,
		interval: BILLING_INTERVAL.YEAR,
		trialDays: 7,
		entitlements: PRO_ENTITLEMENTS,
		active: true,
		sortOrder: 2,
	},
};

export const PLAN_CATALOG_LIST: readonly TPlan[] = D.values(PLAN_CATALOG);

export const FREE_PLAN: TPlan = PLAN_CATALOG[PLAN_CODE.FREE];

export const BILLING_CURRENCY = CURRENCY.USD;

export const planIsPaid = (plan: TPlan): boolean =>
	plan.interval !== BILLING_INTERVAL.NONE;

export const planCatalogFind = (code: string): TPlan | null =>
	A.find(PLAN_CATALOG_LIST, (plan): boolean => plan.code === code) ?? null;

export const entitlementsConsistent = (entitlements: TEntitlements): boolean =>
	entitlements.alerts
		? !A.isEmpty(entitlements.channels) &&
			!A.isEmpty(entitlements.alertFrequencies) &&
			entitlements.dailyAlertCap > 0 &&
			entitlements.instantAlerts ===
				A.includes(entitlements.alertFrequencies, ALERT_FREQUENCY.INSTANT)
		: !entitlements.instantAlerts &&
			A.isEmpty(entitlements.channels) &&
			A.isEmpty(entitlements.alertFrequencies);
