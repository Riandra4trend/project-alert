import {
	OPPORTUNITY_TYPE,
	PROFILE_LIMIT,
	type TCareerProfileFields,
} from "@app/schemas";

export const PROFILE_DEFAULTS: TCareerProfileFields = {
	headline: null,
	summary: null,
	skills: [],
	seniority: null,
	yearsExperience: null,
	opportunityTypes: [OPPORTUNITY_TYPE.JOB, OPPORTUNITY_TYPE.FREELANCE_PROJECT],
	matchThreshold: PROFILE_LIMIT.THRESHOLD_DEFAULT,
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
