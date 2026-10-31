import {
	CURRENCY,
	ELIGIBILITY_SCOPE,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_CATEGORY,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
	SENIORITY,
	type TProfilePreferences,
	type TProfileRequirements,
} from "@app/schemas";
import type {
	TMatchOpportunity,
	TMatchProfile,
	TMatchProjectFacts,
} from "#/matching/domain/match-subject.ts";

export const NOW = new Date("2026-10-25T12:00:00Z");
export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;

export const PROFILE: TMatchProfile = {
	userId: "user-1",
	headline: "Backend Engineer",
	summary: null,
	skills: ["typescript", "node_js", "postgresql"],
	seniority: SENIORITY.SENIOR,
	yearsExperience: 8,
	opportunityTypes: [OPPORTUNITY_TYPE.JOB, OPPORTUNITY_TYPE.FREELANCE_PROJECT],
	matchThreshold: 50,
	requirements: {
		eligibleCountries: [],
		remoteOnly: false,
		employmentTypes: [],
		pricingModels: [],
		minAnnualSalary: null,
		salaryCurrency: null,
		minProjectBudget: null,
		minHourlyRate: null,
		budgetCurrency: null,
		excludedKeywords: [],
	},
	preferences: {
		preferredCountries: [],
		preferredRegions: [],
		remotePreference: null,
		categories: [],
		industries: [],
		keywords: [],
	},
};

export const JOB: TMatchOpportunity = {
	id: "11111111-1111-4111-8111-111111111111",
	type: OPPORTUNITY_TYPE.JOB,
	title: "Senior Backend Engineer",
	organizationName: "Example Labs",
	descriptionText: "Build services with TypeScript and Node.js on PostgreSQL.",
	skills: ["typescript", "node_js", "postgresql", "aws"],
	category: OPPORTUNITY_CATEGORY.SOFTWARE_DEVELOPMENT,
	seniority: SENIORITY.SENIOR,
	remoteType: REMOTE_TYPE.REMOTE,
	countries: [],
	eligibilityScope: ELIGIBILITY_SCOPE.UNKNOWN,
	eligibleCountries: [],
	eligibleRegions: [],
	compensationCurrency: CURRENCY.USD,
	publishedAt: new Date(NOW.getTime() - HOUR_MS),
	job: {
		employmentType: EMPLOYMENT_TYPE.FULL_TIME,
		salaryAnnualMin: 120_000,
		salaryAnnualMax: 150_000,
	},
	project: null,
};

export const PROJECT_FACTS: TMatchProjectFacts = {
	pricingModel: PRICING_MODEL.FIXED,
	budgetMin: 2_000,
	budgetMax: 5_000,
	hourlyRateMin: null,
	hourlyRateMax: null,
};

export const PROJECT: TMatchOpportunity = {
	...JOB,
	id: "22222222-2222-4222-8222-222222222222",
	type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
	title: "API integration project",
	job: null,
	project: PROJECT_FACTS,
};

export const profileWith = (
	requirements: Partial<TProfileRequirements>,
	preferences: Partial<TProfilePreferences> = {},
	fields: Partial<TMatchProfile> = {},
): TMatchProfile => ({
	...PROFILE,
	...fields,
	requirements: { ...PROFILE.requirements, ...requirements },
	preferences: { ...PROFILE.preferences, ...preferences },
});

export const jobWith = (
	fields: Partial<TMatchOpportunity>,
): TMatchOpportunity => ({ ...JOB, ...fields });
