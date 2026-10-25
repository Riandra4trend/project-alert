import { BILLING_UI_MESSAGE } from "@app/messages";
import { D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import { entitlementLines } from "#/libs/subscription/entitlement-lines.ts";
import {
	FREE_ENTITLEMENTS,
	PRO_ENTITLEMENTS,
} from "#/libs/subscription/__tests__/fixtures.ts";

const MSG = BILLING_UI_MESSAGE.ENTITLEMENT;

describe("entitlementLines", () => {
	it("describes a paid plan in plain words", (): void => {
		expect(entitlementLines(PRO_ENTITLEMENTS)).toEqual([
			{ key: "alerts", label: MSG.ALERTS_ON, included: true },
			{ key: "instant_alerts", label: MSG.INSTANT_ON, included: true },
			{
				key: "frequencies",
				label: `${MSG.FREQUENCIES} Instant, Daily digest`,
				included: true,
			},
			{
				key: "saved_opportunities",
				label: MSG.SAVED_UNLIMITED,
				included: true,
			},
			{
				key: "saved_searches",
				label: "Up to 10 saved searches",
				included: true,
			},
			{ key: "listing_delay", label: MSG.DELAY_NONE, included: true },
			{ key: "match_explanations", label: MSG.EXPLANATIONS_ON, included: true },
			{
				key: "daily_alert_cap",
				label: "Up to 20 alerts per day",
				included: true,
			},
		]);
	});

	it("describes a free plan in plain words", (): void => {
		expect(entitlementLines(FREE_ENTITLEMENTS)).toEqual([
			{ key: "alerts", label: MSG.ALERTS_OFF, included: false },
			{ key: "instant_alerts", label: MSG.INSTANT_OFF, included: false },
			{ key: "frequencies", label: MSG.FREQUENCIES_NONE, included: false },
			{ key: "saved_opportunities", label: MSG.SAVED_NONE, included: false },
			{ key: "saved_searches", label: MSG.SEARCHES_NONE, included: false },
			{
				key: "listing_delay",
				label: "See new opportunities after 24 hours",
				included: false,
			},
			{
				key: "match_explanations",
				label: MSG.EXPLANATIONS_OFF,
				included: false,
			},
			{ key: "daily_alert_cap", label: MSG.CAP_NONE, included: false },
		]);
	});

	it("uses singular units for a count of one", (): void => {
		const labels = entitlementLines(
			D.merge(FREE_ENTITLEMENTS, {
				maxSavedOpportunities: 1,
				maxSavedSearches: 1,
				listingDelayHours: 1,
				dailyAlertCap: 1,
			}),
		);
		expect(labels[3]?.label).toBe("Save up to 1 opportunity");
		expect(labels[4]?.label).toBe("Up to 1 saved search");
		expect(labels[5]?.label).toBe("See new opportunities after 1 hour");
		expect(labels[7]?.label).toBe("Up to 1 alert per day");
	});

	it("uses plural units for a limited count", (): void => {
		const labels = entitlementLines(
			D.merge(FREE_ENTITLEMENTS, { maxSavedOpportunities: 25 }),
		);
		expect(labels[3]).toEqual({
			key: "saved_opportunities",
			label: "Save up to 25 opportunities",
			included: true,
		});
	});
});
