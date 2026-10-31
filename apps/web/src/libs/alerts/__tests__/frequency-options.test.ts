import { ALERT_FREQUENCY, type TEntitlements } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	frequencyAllowed,
	frequencyFor,
	frequencyOf,
	frequencyOptions,
	instantLocked,
} from "#/libs/alerts/frequency-options.ts";

const entitlementsOf = (patch: Partial<TEntitlements>): TEntitlements => ({
	alerts: true,
	instantAlerts: false,
	alertFrequencies: [],
	channels: [],
	maxSavedOpportunities: null,
	maxSavedSearches: 10,
	listingDelayHours: 0,
	matchExplanations: true,
	dailyAlertCap: 20,
	...patch,
});

const valuesOf = (entitlements: TEntitlements): readonly string[] =>
	A.map(frequencyOptions(entitlements), (option) => option.value);

describe("frequencyOptions", () => {
	it("hides instant without the instant entitlement", (): void => {
		expect(valuesOf(entitlementsOf({}))).toEqual([
			ALERT_FREQUENCY.DAILY,
			ALERT_FREQUENCY.WEEKLY,
		]);
		expect(instantLocked(entitlementsOf({}))).toBe(true);
	});

	it("offers instant when entitled", (): void => {
		const entitlements = entitlementsOf({ instantAlerts: true });
		expect(valuesOf(entitlements)).toEqual([
			ALERT_FREQUENCY.INSTANT,
			ALERT_FREQUENCY.DAILY,
			ALERT_FREQUENCY.WEEKLY,
		]);
		expect(instantLocked(entitlements)).toBe(false);
		expect(A.head(frequencyOptions(entitlements))?.label).toBe("Instant");
	});

	it("restricts to the plan list when present", (): void => {
		const entitlements = entitlementsOf({
			instantAlerts: true,
			alertFrequencies: [ALERT_FREQUENCY.WEEKLY],
		});
		expect(valuesOf(entitlements)).toEqual([ALERT_FREQUENCY.WEEKLY]);
		expect(instantLocked(entitlements)).toBe(true);
		expect(frequencyAllowed(entitlements, ALERT_FREQUENCY.DAILY)).toBe(false);
	});

	it("falls back to daily when nothing is allowed", (): void => {
		expect(
			valuesOf(entitlementsOf({ alertFrequencies: [ALERT_FREQUENCY.INSTANT] })),
		).toEqual([ALERT_FREQUENCY.DAILY]);
	});
});

describe("frequencyFor", () => {
	it("keeps an allowed stored frequency", (): void => {
		expect(frequencyFor(ALERT_FREQUENCY.WEEKLY, entitlementsOf({}))).toBe(
			ALERT_FREQUENCY.WEEKLY,
		);
	});

	it("replaces a frequency the plan no longer allows", (): void => {
		expect(frequencyFor(ALERT_FREQUENCY.INSTANT, entitlementsOf({}))).toBe(
			ALERT_FREQUENCY.DAILY,
		);
		expect(
			frequencyFor(
				ALERT_FREQUENCY.DAILY,
				entitlementsOf({ alertFrequencies: [ALERT_FREQUENCY.WEEKLY] }),
			),
		).toBe(ALERT_FREQUENCY.WEEKLY);
	});
});

describe("frequencyOf", () => {
	it("parses a frequency or falls back to daily", (): void => {
		expect(frequencyOf(ALERT_FREQUENCY.WEEKLY)).toBe(ALERT_FREQUENCY.WEEKLY);
		expect(frequencyOf("hourly")).toBe(ALERT_FREQUENCY.DAILY);
	});
});
