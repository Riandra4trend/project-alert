import { z } from "zod";
import { baseSchema, type TEntityOf } from "../shared/base-schema.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import { opportunitySummarySchema } from "./opportunity.ts";
import { opportunityTypeSchema } from "./opportunity-enums.ts";
import { opportunityFiltersSchema } from "./opportunity-list.ts";

export const SAVED_NOTE_MAX = 500;
export const SAVED_SEARCH_NAME_MAX = 80;

export const savedOpportunitySchema = z.object({
	opportunity: opportunitySummarySchema,
	note: z.string().nullable(),
	savedAt: z.iso.datetime(),
});
export type TSavedOpportunity = z.infer<typeof savedOpportunitySchema>;

export const savedOpportunityListInputSchema = paginationSchema.extend({
	type: opportunityTypeSchema.optional(),
});
export type TSavedOpportunityListInput = z.infer<
	typeof savedOpportunityListInputSchema
>;

export const savedOpportunityListSchema = paginated(savedOpportunitySchema);
export type TSavedOpportunityList = z.infer<typeof savedOpportunityListSchema>;

export const opportunitySaveInputSchema = z.object({
	opportunityId: z.uuid(),
	note: z.string().max(SAVED_NOTE_MAX).optional(),
});
export type TOpportunitySaveInput = z.infer<typeof opportunitySaveInputSchema>;

export const opportunityUnsaveInputSchema = z.object({
	opportunityId: z.uuid(),
});
export type TOpportunityUnsaveInput = z.infer<
	typeof opportunityUnsaveInputSchema
>;

export const savedSearchSchema = baseSchema(z.uuid()).extend({
	name: z.string().min(1).max(SAVED_SEARCH_NAME_MAX),
	filters: opportunityFiltersSchema,
});
export type TSavedSearch = TEntityOf<z.infer<typeof savedSearchSchema>>;

export const savedSearchCreateInputSchema = z.object({
	name: z.string().trim().min(1).max(SAVED_SEARCH_NAME_MAX),
	filters: opportunityFiltersSchema,
});
export type TSavedSearchCreateInput = z.infer<
	typeof savedSearchCreateInputSchema
>;

export const savedSearchIdInputSchema = z.object({ id: z.uuid() });
export type TSavedSearchIdInput = z.infer<typeof savedSearchIdInputSchema>;

export const savedSearchListSchema = z.object({
	items: z.array(savedSearchSchema),
	limit: z.number().int().min(0),
});
export type TSavedSearchList = z.infer<typeof savedSearchListSchema>;
