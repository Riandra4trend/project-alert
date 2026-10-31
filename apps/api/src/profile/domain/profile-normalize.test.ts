import { OPPORTUNITY_TYPE, type TCareerProfileFields } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { profileCompleteness } from "#/profile/domain/profile-completeness.ts";
import { PROFILE_DEFAULTS } from "#/profile/domain/profile-defaults.ts";
import {
	profileFieldsNormalize,
	skillNormalize,
	skillsNormalize,
} from "#/profile/domain/profile-normalize.ts";

const FULL_PROFILE: TCareerProfileFields = {
	...PROFILE_DEFAULTS,
	headline: "Backend engineer",
	summary: "Builds APIs",
	skills: ["typescript", "node_js", "postgresql", "docker", "aws"],
	seniority: "senior",
	yearsExperience: 8,
	requirements: {
		...PROFILE_DEFAULTS.requirements,
		remoteOnly: true,
		minAnnualSalary: 90_000,
	},
	preferences: {
		...PROFILE_DEFAULTS.preferences,
		categories: ["software_development"],
		keywords: ["api"],
		remotePreference: "remote",
	},
} as TCareerProfileFields;

describe("skillNormalize", () => {
	it("keeps taxonomy keys, maps aliases and spaced names to keys, and lowercases custom skills", (): void => {
		expect(skillNormalize("typescript")).toBe("typescript");
		expect(skillNormalize("  JS ")).toBe("javascript");
		expect(skillNormalize("Machine   Learning")).toBe("machine_learning");
		expect(skillNormalize("k8s")).toBe("kubernetes");
		expect(skillNormalize("Underwater Basket Weaving")).toBe(
			"underwater basket weaving",
		);
	});

	it("dedupes after normalizing and drops blanks", (): void => {
		expect(
			skillsNormalize(["TypeScript", "ts", " typescript ", "", "Golang", "go"]),
		).toEqual(["typescript", "go"]);
	});
});

describe("profileFieldsNormalize", () => {
	it("dedupes lists, blanks to null and leaves requirements apart from preferences", (): void => {
		const normalized = profileFieldsNormalize({
			...FULL_PROFILE,
			headline: "   ",
			opportunityTypes: [OPPORTUNITY_TYPE.JOB, OPPORTUNITY_TYPE.JOB],
			requirements: {
				...FULL_PROFILE.requirements,
				excludedKeywords: ["crypto", "crypto"],
			},
			preferences: {
				...FULL_PROFILE.preferences,
				keywords: ["api", "api", "graphql"],
			},
		});

		expect(normalized.headline).toBeNull();
		expect(normalized.opportunityTypes).toEqual([OPPORTUNITY_TYPE.JOB]);
		expect(normalized.requirements.excludedKeywords).toEqual(["crypto"]);
		expect(normalized.preferences.keywords).toEqual(["api", "graphql"]);
		expect(normalized.requirements.remoteOnly).toBe(true);
		expect(normalized.preferences.remotePreference).toBe("remote");
	});
});

describe("profileCompleteness", () => {
	it("scores the default profile at zero and a full profile at one hundred", (): void => {
		expect(profileCompleteness(PROFILE_DEFAULTS)).toBe(0);
		expect(profileCompleteness(FULL_PROFILE)).toBe(100);
	});

	it("gives partial credit for a short skill list", (): void => {
		const partial = { ...PROFILE_DEFAULTS, skills: ["typescript", "react"] };

		expect(profileCompleteness(partial)).toBe(8);
	});
});
