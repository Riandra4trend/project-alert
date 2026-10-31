import { z } from "zod";
import {
	employmentTypeSchema,
	opportunityTypeSchema,
	pricingModelSchema,
	remoteTypeSchema,
	senioritySchema,
} from "../opportunity/opportunity-enums.ts";
import {
	industrySchema,
	opportunityCategorySchema,
} from "../taxonomy/categories.ts";
import { countryCodeSchema } from "../taxonomy/countries.ts";
import { currencySchema } from "../taxonomy/currencies.ts";
import { regionSchema } from "../taxonomy/regions.ts";
import { skillSchema } from "../taxonomy/skills.ts";

export const PROFILE_LIMIT = {
	HEADLINE_MAX: 120,
	SUMMARY_MAX: 2_000,
	SKILLS_MAX: 50,
	KEYWORDS_MAX: 20,
	KEYWORD_MAX_LENGTH: 60,
	COUNTRIES_MAX: 30,
	YEARS_MAX: 60,
	THRESHOLD_DEFAULT: 50,
} as const;

const keywordSchema = z
	.string()
	.trim()
	.toLowerCase()
	.min(1)
	.max(PROFILE_LIMIT.KEYWORD_MAX_LENGTH);

const amountSchema = z.number().nonnegative().nullable();

export const profileRequirementsSchema = z.object({
	eligibleCountries: z
		.array(countryCodeSchema)
		.max(PROFILE_LIMIT.COUNTRIES_MAX),
	remoteOnly: z.boolean(),
	employmentTypes: z.array(employmentTypeSchema),
	pricingModels: z.array(pricingModelSchema),
	minAnnualSalary: amountSchema,
	salaryCurrency: currencySchema.nullable(),
	minProjectBudget: amountSchema,
	minHourlyRate: amountSchema,
	budgetCurrency: currencySchema.nullable(),
	excludedKeywords: z.array(keywordSchema).max(PROFILE_LIMIT.KEYWORDS_MAX),
});
export type TProfileRequirements = z.infer<typeof profileRequirementsSchema>;

export const profilePreferencesSchema = z.object({
	preferredCountries: z
		.array(countryCodeSchema)
		.max(PROFILE_LIMIT.COUNTRIES_MAX),
	preferredRegions: z.array(regionSchema),
	remotePreference: remoteTypeSchema.nullable(),
	categories: z.array(opportunityCategorySchema),
	industries: z.array(industrySchema),
	keywords: z.array(keywordSchema).max(PROFILE_LIMIT.KEYWORDS_MAX),
});
export type TProfilePreferences = z.infer<typeof profilePreferencesSchema>;

export const careerProfileFieldsSchema = z.object({
	headline: z.string().trim().max(PROFILE_LIMIT.HEADLINE_MAX).nullable(),
	summary: z.string().trim().max(PROFILE_LIMIT.SUMMARY_MAX).nullable(),
	skills: z.array(skillSchema).max(PROFILE_LIMIT.SKILLS_MAX),
	seniority: senioritySchema.nullable(),
	yearsExperience: z
		.number()
		.int()
		.min(0)
		.max(PROFILE_LIMIT.YEARS_MAX)
		.nullable(),
	opportunityTypes: z.array(opportunityTypeSchema).min(1),
	matchThreshold: z.number().int().min(0).max(100),
	requirements: profileRequirementsSchema,
	preferences: profilePreferencesSchema,
});
export type TCareerProfileFields = z.infer<typeof careerProfileFieldsSchema>;

export const careerProfileSchema = careerProfileFieldsSchema.extend({
	completeness: z.number().int().min(0).max(100),
	exists: z.boolean(),
	updatedAt: z.iso.datetime().nullable(),
});
export type TCareerProfile = z.infer<typeof careerProfileSchema>;

export const careerProfileUpdateInputSchema = careerProfileFieldsSchema;
export type TCareerProfileUpdateInput = z.infer<
	typeof careerProfileUpdateInputSchema
>;
