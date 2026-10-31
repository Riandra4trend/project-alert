import {
	ELIGIBILITY_SCOPE,
	OPPORTUNITY_TYPE,
	REGION,
	REMOTE_TYPE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { matchRejectionOf } from "#/matching/domain/match-constraints.ts";
import {
	JOB,
	jobWith,
	PROFILE,
	PROJECT,
	profileWith,
} from "#/matching/domain/match-fixtures.test-support.ts";
import {
	MATCH_REJECTION,
	type TMatchOpportunity,
} from "#/matching/domain/match-subject.ts";

const restricted = (
	countries: string[],
	regions: string[] = [],
): TMatchOpportunity =>
	jobWith({
		eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
		eligibleCountries: countries,
		eligibleRegions: regions,
	});

describe("matchRejectionOf", () => {
	it("accepts the baseline pair", (): void => {
		expect(matchRejectionOf(PROFILE, JOB)).toBeUndefined();
	});

	it("rejects an opportunity type the profile does not want", (): void => {
		const profile = profileWith(
			{},
			{},
			{ opportunityTypes: [OPPORTUNITY_TYPE.JOB] },
		);
		expect(matchRejectionOf(profile, PROJECT)).toBe(
			MATCH_REJECTION.OPPORTUNITY_TYPE,
		);
	});

	it("rejects an excluded keyword as a case-insensitive whole word", (): void => {
		const profile = profileWith({ excludedKeywords: ["crypto"] });
		expect(
			matchRejectionOf(profile, jobWith({ title: "Crypto Backend Engineer" })),
		).toBe(MATCH_REJECTION.EXCLUDED_KEYWORD);
		expect(
			matchRejectionOf(profile, jobWith({ organizationName: "CRYPTO Corp" })),
		).toBe(MATCH_REJECTION.EXCLUDED_KEYWORD);
		expect(
			matchRejectionOf(
				profile,
				jobWith({ descriptionText: "We trade crypto, daily." }),
			),
		).toBe(MATCH_REJECTION.EXCLUDED_KEYWORD);
		expect(
			matchRejectionOf(
				profile,
				jobWith({ descriptionText: "Applied cryptography team" }),
			),
		).toBeUndefined();
	});

	it("rejects restricted eligibility that excludes every user country", (): void => {
		expect(
			matchRejectionOf(
				profileWith({ eligibleCountries: ["DE"] }),
				restricted(["US"]),
			),
		).toBe(MATCH_REJECTION.ELIGIBILITY);
		expect(
			matchRejectionOf(
				profileWith({ eligibleCountries: ["US", "DE"] }),
				restricted(["US"]),
			),
		).toBeUndefined();
	});

	it("expands eligible regions into countries", (): void => {
		const eu = restricted([], [REGION.EUROPEAN_UNION]);
		expect(
			matchRejectionOf(profileWith({ eligibleCountries: ["DE"] }), eu),
		).toBeUndefined();
		expect(
			matchRejectionOf(profileWith({ eligibleCountries: ["US"] }), eu),
		).toBe(MATCH_REJECTION.ELIGIBILITY);
		expect(
			matchRejectionOf(
				profileWith({ eligibleCountries: ["US"] }),
				restricted([], [REGION.WORLDWIDE]),
			),
		).toBeUndefined();
	});

	it("never rejects on unknown or unlisted eligibility", (): void => {
		const profile = profileWith({ eligibleCountries: ["DE"] });
		expect(matchRejectionOf(profile, restricted([]))).toBeUndefined();
		expect(
			matchRejectionOf(
				profile,
				jobWith({
					eligibilityScope: ELIGIBILITY_SCOPE.UNKNOWN,
					eligibleCountries: ["US"],
				}),
			),
		).toBeUndefined();
		expect(matchRejectionOf(PROFILE, restricted(["US"]))).toBeUndefined();
	});

	it("rejects onsite and hybrid work for remote-only profiles", (): void => {
		const profile = profileWith({ remoteOnly: true });
		expect(
			matchRejectionOf(profile, jobWith({ remoteType: REMOTE_TYPE.ONSITE })),
		).toBe(MATCH_REJECTION.REMOTE_ONLY);
		expect(
			matchRejectionOf(profile, jobWith({ remoteType: REMOTE_TYPE.HYBRID })),
		).toBe(MATCH_REJECTION.REMOTE_ONLY);
		expect(
			matchRejectionOf(profile, jobWith({ remoteType: REMOTE_TYPE.UNKNOWN })),
		).toBeUndefined();
		expect(matchRejectionOf(profile, JOB)).toBeUndefined();
	});
});
