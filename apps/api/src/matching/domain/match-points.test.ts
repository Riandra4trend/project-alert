import {
	CURRENCY,
	ELIGIBILITY_SCOPE,
	MATCH_REASON_KIND,
	OPPORTUNITY_CATEGORY,
	REGION,
	REMOTE_TYPE,
	SENIORITY,
	type TSeniority,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	DAY_MS,
	JOB,
	jobWith,
	NOW,
	PROFILE,
	profileWith,
} from "#/matching/domain/match-fixtures.test-support.ts";
import {
	categoryPointsOf,
	freshnessPointsOf,
	placePointsOf,
	remotePointsOf,
	seniorityPointsOf,
} from "#/matching/domain/match-points-fit.ts";
import { compensationPointsOf } from "#/matching/domain/match-points-pay.ts";
import { keywordPointsOf } from "#/matching/domain/match-points-text.ts";

describe("match points", () => {
	it("weights keywords in the title above the description", (): void => {
		const profile = profileWith(
			{},
			{ keywords: ["services"] },
			{ headline: null },
		);

		expect(keywordPointsOf(profile, JOB)).toEqual({
			kind: MATCH_REASON_KIND.KEYWORDS,
			values: ["services"],
			points: 4,
		});
		expect(
			keywordPointsOf(
				profileWith({}, { keywords: ["senior"] }, { headline: null }),
				JOB,
			),
		).toEqual({
			kind: MATCH_REASON_KIND.TITLE,
			values: ["senior"],
			points: 10,
		});
	});

	it("awards preferred categories with their label", (): void => {
		const profile = profileWith(
			{},
			{ categories: [OPPORTUNITY_CATEGORY.SOFTWARE_DEVELOPMENT] },
		);

		expect(categoryPointsOf(profile, JOB)).toEqual({
			kind: MATCH_REASON_KIND.CATEGORY,
			values: ["Software development"],
			points: 10,
		});
		expect(categoryPointsOf(PROFILE, JOB).points).toBe(0);
		expect(categoryPointsOf(profile, jobWith({ category: null })).points).toBe(
			0,
		);
	});

	it("scores seniority exact, adjacent, unknown and distant", (): void => {
		const points = (seniority: TSeniority): number =>
			seniorityPointsOf(PROFILE, jobWith({ seniority })).points;

		expect(points(SENIORITY.SENIOR)).toBe(10);
		expect(points(SENIORITY.LEAD)).toBe(5);
		expect(points(SENIORITY.MID)).toBe(5);
		expect(points(SENIORITY.UNKNOWN)).toBe(2);
		expect(points(SENIORITY.JUNIOR)).toBe(0);
		expect(
			seniorityPointsOf(profileWith({}, {}, { seniority: null }), JOB).points,
		).toBe(0);
	});

	it("matches the remote preference", (): void => {
		const profile = profileWith({}, { remotePreference: REMOTE_TYPE.REMOTE });

		expect(remotePointsOf(profile, JOB)).toEqual({
			kind: MATCH_REASON_KIND.REMOTE,
			values: ["Remote"],
			points: 5,
		});
		expect(
			remotePointsOf(profile, jobWith({ remoteType: REMOTE_TYPE.ONSITE }))
				.points,
		).toBe(0);
		expect(remotePointsOf(PROFILE, JOB).points).toBe(0);
	});

	it("matches preferred countries through region expansion", (): void => {
		const profile = profileWith(
			{},
			{ preferredRegions: [REGION.EUROPEAN_UNION] },
		);

		expect(placePointsOf(profile, jobWith({ countries: ["DE"] }))).toEqual({
			kind: MATCH_REASON_KIND.LOCATION,
			values: ["Germany"],
			points: 5,
		});
		expect(placePointsOf(profile, jobWith({ countries: ["US"] })).points).toBe(
			0,
		);
		expect(
			placePointsOf(
				profileWith({}, { preferredCountries: ["IN"] }),
				jobWith({ eligibilityScope: ELIGIBILITY_SCOPE.WORLDWIDE }),
			),
		).toEqual({
			kind: MATCH_REASON_KIND.LOCATION,
			values: ["Worldwide"],
			points: 5,
		});
		expect(placePointsOf(PROFILE, jobWith({ countries: ["DE"] })).points).toBe(
			0,
		);
	});

	it("awards compensation meeting the minimum in the same currency", (): void => {
		const wanted = { minAnnualSalary: 140_000, salaryCurrency: CURRENCY.USD };

		expect(compensationPointsOf(profileWith(wanted), JOB)).toEqual({
			kind: MATCH_REASON_KIND.COMPENSATION,
			values: ["USD 150000"],
			points: 5,
		});
		expect(
			compensationPointsOf(
				profileWith({ ...wanted, salaryCurrency: CURRENCY.EUR }),
				JOB,
			).points,
		).toBe(0);
		expect(compensationPointsOf(PROFILE, JOB).points).toBe(0);
	});

	it("decays freshness linearly over seven days", (): void => {
		const at = (ageMs: number): number =>
			freshnessPointsOf(
				jobWith({ publishedAt: new Date(NOW.getTime() - ageMs) }),
				NOW,
			).points;

		expect(at(0)).toBe(5);
		expect(at(3.5 * DAY_MS)).toBe(3);
		expect(at(6 * DAY_MS)).toBe(1);
		expect(at(8 * DAY_MS)).toBe(0);
		expect(freshnessPointsOf(jobWith({ publishedAt: null }), NOW).points).toBe(
			0,
		);
	});
});
