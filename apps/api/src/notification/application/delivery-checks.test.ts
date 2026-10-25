import { ALERT_FREQUENCY, OPPORTUNITY_STATUS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	dailyCapOf,
	digestInstead,
	opportunityAvailable,
} from "#/notification/application/delivery-checks.ts";
import {
	alertViewOf,
	grantOf,
	NOW,
	preferenceOf,
} from "#/notification/application/notification-fixtures.test-support.ts";

const HOUR_MS = 3_600_000;
const opportunity = alertViewOf().opportunity;

describe("digestInstead", () => {
	it("keeps fresh instant alerts instant", (): void => {
		expect(digestInstead(grantOf(), preferenceOf(), NOW, NOW)).toBe(false);
	});

	it("moves alerts older than a day to the digest", (): void => {
		const createdAt = new Date(NOW.getTime() - 25 * HOUR_MS);

		expect(digestInstead(grantOf(), preferenceOf(), createdAt, NOW)).toBe(true);
	});

	it("moves alerts to the digest after a downgrade or frequency change", (): void => {
		expect(
			digestInstead(
				grantOf({ instantAlerts: false }),
				preferenceOf(),
				NOW,
				NOW,
			),
		).toBe(true);
		expect(
			digestInstead(
				grantOf(),
				preferenceOf({ frequency: ALERT_FREQUENCY.DAILY }),
				NOW,
				NOW,
			),
		).toBe(true);
	});
});

describe("opportunityAvailable", () => {
	it("rejects hidden, duplicate, expired and past-deadline records", (): void => {
		expect(opportunityAvailable(opportunity, NOW)).toBe(true);
		expect(opportunityAvailable({ ...opportunity, hiddenAt: NOW }, NOW)).toBe(
			false,
		);
		expect(
			opportunityAvailable({ ...opportunity, duplicateOfId: "other" }, NOW),
		).toBe(false);
		expect(
			opportunityAvailable(
				{ ...opportunity, status: OPPORTUNITY_STATUS.EXPIRED },
				NOW,
			),
		).toBe(false);
		expect(
			opportunityAvailable(
				{
					...opportunity,
					applicationDeadline: new Date(NOW.getTime() - HOUR_MS),
				},
				NOW,
			),
		).toBe(false);
	});
});

describe("dailyCapOf", () => {
	it("uses the stricter of the preference and plan caps", (): void => {
		expect(dailyCapOf(20, grantOf({ dailyAlertCap: 5 }))).toBe(5);
		expect(dailyCapOf(20, grantOf({ dailyAlertCap: 0 }))).toBe(20);
	});
});
