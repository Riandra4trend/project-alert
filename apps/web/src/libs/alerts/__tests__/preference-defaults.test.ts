import {
	ALERT_FREQUENCY,
	type TEntitlements,
	type TNotificationPreference,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { preferenceDefaults } from "#/libs/alerts/preference-defaults.ts";

const entitlements: TEntitlements = {
	alerts: true,
	instantAlerts: false,
	alertFrequencies: [],
	channels: [],
	maxSavedOpportunities: null,
	maxSavedSearches: 10,
	listingDelayHours: 0,
	matchExplanations: true,
	dailyAlertCap: 20,
};

const stored: TNotificationPreference = {
	emailEnabled: true,
	frequency: ALERT_FREQUENCY.INSTANT,
	digestHour: 8,
	digestWeekday: 1,
	timezone: "UTC",
	pausedUntil: null,
	dailyCap: 20,
};

describe("preferenceDefaults", () => {
	it("applies the browser zone and an allowed frequency", (): void => {
		expect(preferenceDefaults(stored, entitlements, "Europe/Berlin")).toEqual({
			...stored,
			frequency: ALERT_FREQUENCY.DAILY,
			timezone: "Europe/Berlin",
		});
	});

	it("keeps a chosen zone and frequency", (): void => {
		const chosen = {
			...stored,
			frequency: ALERT_FREQUENCY.WEEKLY,
			timezone: "Asia/Tokyo",
		};
		expect(preferenceDefaults(chosen, entitlements, "Europe/Berlin")).toEqual(
			chosen,
		);
	});
});
