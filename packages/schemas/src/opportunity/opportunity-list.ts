import { z } from "zod";
import { paginationSchema } from "../shared/pagination.ts";
import { searchQuerySchema } from "../shared/search.ts";
import { SORT_DIRECTION, sortDirectionSchema } from "../shared/sort.ts";
import { opportunityCategorySchema } from "../taxonomy/categories.ts";
import { countryCodeSchema } from "../taxonomy/countries.ts";
import { currencySchema } from "../taxonomy/currencies.ts";
import { regionSchema } from "../taxonomy/regions.ts";
import { skillSchema } from "../taxonomy/skills.ts";
import { opportunitySummarySchema } from "./opportunity.ts";
import {
	compensationPeriodSchema,
	employmentTypeSchema,
	opportunityTypeSchema,
	pricingModelSchema,
	remoteTypeSchema,
	senioritySchema,
} from "./opportunity-enums.ts";

export const OPPORTUNITY_SORT = {
	NEWEST: "newest",
	RELEVANCE: "relevance",
	COMPENSATION: "compensation",
} as const;
export type TOpportunitySort =
	(typeof OPPORTUNITY_SORT)[keyof typeof OPPORTUNITY_SORT];
export const opportunitySortSchema = z.enum(OPPORTUNITY_SORT);

export const OPPORTUNITY_FILTER_SKILLS_MAX = 10;
export const OPPORTUNITY_WITHIN_DAYS_MAX = 90;
export const SOURCE_ID_MAX = 64;

const withinDaysSchema = z.coerce
	.number()
	.int()
	.min(1)
	.max(OPPORTUNITY_WITHIN_DAYS_MAX);

export const opportunityFiltersSchema = z.object({
	type: opportunityTypeSchema.optional(),
	search: searchQuerySchema.optional(),
	skills: z.array(skillSchema).max(OPPORTUNITY_FILTER_SKILLS_MAX).optional(),
	country: countryCodeSchema.optional(),
	region: regionSchema.optional(),
	remote: remoteTypeSchema.optional(),
	category: opportunityCategorySchema.optional(),
	seniority: senioritySchema.optional(),
	employmentType: employmentTypeSchema.optional(),
	pricingModel: pricingModelSchema.optional(),
	sourceId: z.string().max(SOURCE_ID_MAX).optional(),
	organization: searchQuerySchema.optional(),
	minCompensation: z.coerce.number().nonnegative().optional(),
	currency: currencySchema.optional(),
	compensationPeriod: compensationPeriodSchema.optional(),
	postedWithinDays: withinDaysSchema.optional(),
	deadlineWithinDays: withinDaysSchema.optional(),
});
export type TOpportunityFilters = z.infer<typeof opportunityFiltersSchema>;

export const opportunityListInputSchema = paginationSchema
	.extend(opportunityFiltersSchema.shape)
	.extend({
		sortBy: opportunitySortSchema.default(OPPORTUNITY_SORT.NEWEST),
		sortDir: sortDirectionSchema.default(SORT_DIRECTION.DESC),
	});
export type TOpportunityListInput = z.infer<typeof opportunityListInputSchema>;

export const opportunityAccessSchema = z.object({
	planCode: z.string(),
	delayHours: z.number().int().min(0),
	hiddenCount: z.number().int().min(0),
});
export type TOpportunityAccess = z.infer<typeof opportunityAccessSchema>;

export const opportunityListSchema = z.object({
	items: z.array(opportunitySummarySchema),
	total: z.number().int().min(0),
	page: z.number().int().min(1),
	pageSize: z.number().int().min(1),
	access: opportunityAccessSchema,
});
export type TOpportunityList = z.infer<typeof opportunityListSchema>;

export const opportunityFacetsInputSchema = z.object({
	type: opportunityTypeSchema.optional(),
});
export type TOpportunityFacetsInput = z.infer<
	typeof opportunityFacetsInputSchema
>;

const facetCountSchema = z.object({
	key: z.string(),
	label: z.string(),
	count: z.number().int().min(0),
});
export type TFacetCount = z.infer<typeof facetCountSchema>;

export const opportunityFacetsSchema = z.object({
	sources: z.array(facetCountSchema),
	categories: z.array(facetCountSchema),
	countries: z.array(facetCountSchema),
	skills: z.array(facetCountSchema),
	employmentTypes: z.array(facetCountSchema),
	pricingModels: z.array(facetCountSchema),
	currencies: z.array(facetCountSchema),
	remoteTypes: z.array(facetCountSchema),
	total: z.number().int().min(0),
});
export type TOpportunityFacets = z.infer<typeof opportunityFacetsSchema>;
