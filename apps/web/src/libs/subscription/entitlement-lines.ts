import { ALERT_FREQUENCY_LABEL, BILLING_UI_MESSAGE } from "@app/messages";
import type { TEntitlements } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";

const MSG = BILLING_UI_MESSAGE.ENTITLEMENT;

export const ENTITLEMENT_LINE = {
	ALERTS: "alerts",
	INSTANT_ALERTS: "instant_alerts",
	FREQUENCIES: "frequencies",
	SAVED_OPPORTUNITIES: "saved_opportunities",
	SAVED_SEARCHES: "saved_searches",
	LISTING_DELAY: "listing_delay",
	MATCH_EXPLANATIONS: "match_explanations",
	DAILY_ALERT_CAP: "daily_alert_cap",
} as const;

export type TEntitlementLineKey =
	(typeof ENTITLEMENT_LINE)[keyof typeof ENTITLEMENT_LINE];

export type TEntitlementLine = {
	key: TEntitlementLineKey;
	label: string;
	included: boolean;
};

const unit = (count: number, one: string, many: string): string =>
	`${String(count)} ${count === 1 ? one : many}`;

const toggleLine = (
	key: TEntitlementLineKey,
	included: boolean,
	on: string,
	off: string,
): TEntitlementLine => ({ key, label: included ? on : off, included });

const frequenciesLine = (entitlements: TEntitlements): TEntitlementLine =>
	match(A.isEmpty(entitlements.alertFrequencies))
		.with(
			true,
			(): TEntitlementLine => ({
				key: ENTITLEMENT_LINE.FREQUENCIES,
				label: MSG.FREQUENCIES_NONE,
				included: false,
			}),
		)
		.otherwise(
			(): TEntitlementLine => ({
				key: ENTITLEMENT_LINE.FREQUENCIES,
				label: `${MSG.FREQUENCIES} ${A.join(
					A.map(
						entitlements.alertFrequencies,
						(frequency) => ALERT_FREQUENCY_LABEL[frequency],
					),
					MSG.FREQUENCY_SEPARATOR,
				)}`,
				included: true,
			}),
		);

const savedOpportunitiesLine = (limit: number | null): TEntitlementLine => ({
	key: ENTITLEMENT_LINE.SAVED_OPPORTUNITIES,
	label: match(limit)
		.with(P.nullish, (): string => MSG.SAVED_UNLIMITED)
		.with(0, (): string => MSG.SAVED_NONE)
		.otherwise(
			(count): string =>
				`${MSG.SAVED_UP_TO} ${unit(count, MSG.SAVED_UNIT_ONE, MSG.SAVED_UNIT_MANY)}`,
		),
	included: limit !== 0,
});

const savedSearchesLine = (limit: number): TEntitlementLine => ({
	key: ENTITLEMENT_LINE.SAVED_SEARCHES,
	label: match(limit)
		.with(0, (): string => MSG.SEARCHES_NONE)
		.otherwise(
			(count): string =>
				`${MSG.SEARCHES_UP_TO} ${unit(count, MSG.SEARCHES_UNIT_ONE, MSG.SEARCHES_UNIT_MANY)}`,
		),
	included: limit > 0,
});

const listingDelayLine = (hours: number): TEntitlementLine => ({
	key: ENTITLEMENT_LINE.LISTING_DELAY,
	label: match(hours)
		.with(0, (): string => MSG.DELAY_NONE)
		.otherwise(
			(delay): string =>
				`${MSG.DELAY_PREFIX} ${unit(delay, MSG.HOUR_ONE, MSG.HOUR_MANY)}`,
		),
	included: hours === 0,
});

const dailyCapLine = (cap: number): TEntitlementLine => ({
	key: ENTITLEMENT_LINE.DAILY_ALERT_CAP,
	label: match(cap)
		.with(0, (): string => MSG.CAP_NONE)
		.otherwise(
			(count): string =>
				`${MSG.CAP_UP_TO} ${unit(count, MSG.CAP_UNIT_ONE, MSG.CAP_UNIT_MANY)}`,
		),
	included: cap > 0,
});

export const entitlementLines = (
	entitlements: TEntitlements,
): readonly TEntitlementLine[] => [
	toggleLine(
		ENTITLEMENT_LINE.ALERTS,
		entitlements.alerts,
		MSG.ALERTS_ON,
		MSG.ALERTS_OFF,
	),
	toggleLine(
		ENTITLEMENT_LINE.INSTANT_ALERTS,
		entitlements.instantAlerts,
		MSG.INSTANT_ON,
		MSG.INSTANT_OFF,
	),
	frequenciesLine(entitlements),
	savedOpportunitiesLine(entitlements.maxSavedOpportunities),
	savedSearchesLine(entitlements.maxSavedSearches),
	listingDelayLine(entitlements.listingDelayHours),
	toggleLine(
		ENTITLEMENT_LINE.MATCH_EXPLANATIONS,
		entitlements.matchExplanations,
		MSG.EXPLANATIONS_ON,
		MSG.EXPLANATIONS_OFF,
	),
	dailyCapLine(entitlements.dailyAlertCap),
];
