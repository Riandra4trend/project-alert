import {
	COMPENSATION_PERIOD,
	MATCH_REASON_KIND,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	REMOTE_TYPE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import type { TAlertView } from "#/notification/domain/notification-view.ts";
import {
	alertMailItemOf,
	alertMailLinksOf,
	compensationOf,
} from "#/notification/infrastructure/alert-mail-item.ts";

const ORIGIN = "https://app.test";

const base: TAlertView["opportunity"] = {
	id: "22222222-2222-4222-8222-222222222222",
	title: "Engineer",
	type: OPPORTUNITY_TYPE.JOB,
	organizationName: null,
	canonicalUrl: "https://board.test/1",
	locationText: null,
	remoteType: REMOTE_TYPE.UNKNOWN,
	compensationMin: null,
	compensationMax: null,
	compensationCurrency: null,
	compensationPeriod: COMPENSATION_PERIOD.UNKNOWN,
	compensationText: null,
	status: OPPORTUNITY_STATUS.ACTIVE,
	hiddenAt: null,
	duplicateOfId: null,
	applicationDeadline: null,
	sourceName: "Board",
	sourceAttribution: null,
};

const alertViewOf = (overrides: Partial<TAlertView> = {}): TAlertView => ({
	notificationId: "11111111-1111-4111-8111-111111111111",
	userId: "user-1",
	userEmail: "member@test.app",
	userName: "Member",
	createdAt: new Date("2026-10-25T12:00:00Z"),
	score: 80,
	reasons: [],
	opportunity: base,
	...overrides,
});

describe("alertMailItemOf", () => {
	it("keeps unknown fields null instead of inventing them", (): void => {
		const item = alertMailItemOf(alertViewOf(), ORIGIN);

		expect(item.organizationName).toBeNull();
		expect(item.compensation).toBeNull();
		expect(item.location).toBeNull();
		expect(item.remote).toBeNull();
		expect(item.detailUrl).toBe(`${ORIGIN}/app/opportunities/${base.id}`);
	});

	it("lists the top three reasons by points", (): void => {
		const item = alertMailItemOf(
			alertViewOf({
				reasons: [
					{ kind: MATCH_REASON_KIND.FRESHNESS, values: [], points: 1 },
					{
						kind: MATCH_REASON_KIND.SKILLS,
						values: ["TypeScript", "Go"],
						points: 40,
					},
					{ kind: MATCH_REASON_KIND.TITLE, values: [], points: 20 },
					{ kind: MATCH_REASON_KIND.REMOTE, values: [], points: 10 },
				],
			}),
			ORIGIN,
		);

		expect(item.reasons).toEqual([
			"Skills: TypeScript, Go",
			"Title",
			"Work arrangement",
		]);
	});

	it("labels a known work arrangement", (): void => {
		const item = alertMailItemOf(
			alertViewOf({ opportunity: { ...base, remoteType: REMOTE_TYPE.REMOTE } }),
			ORIGIN,
		);

		expect(item.remote).toBe("Remote");
	});
});

describe("compensationOf", () => {
	it("prefers the source text, then a structured range", (): void => {
		expect(compensationOf({ ...base, compensationText: "Competitive" })).toBe(
			"Competitive",
		);
		expect(
			compensationOf({
				...base,
				compensationMin: 50000,
				compensationMax: 70000,
				compensationCurrency: "USD",
				compensationPeriod: COMPENSATION_PERIOD.YEAR,
			}),
		).toBe("USD 50,000 - 70,000 per year");
	});
});

describe("alertMailLinksOf", () => {
	it("builds the unsubscribe page and one-click endpoint", (): void => {
		const links = alertMailLinksOf("tok_en-1", ORIGIN);

		expect(links.unsubscribeUrl).toBe(
			`${ORIGIN}/app/unsubscribe?token=tok_en-1`,
		);
		expect(links.oneClickUrl).toBe(
			`${ORIGIN}/api/notifications/unsubscribe/tok_en-1`,
		);
		expect(links.manageUrl).toBe(`${ORIGIN}/app/alerts`);
	});
});
