import { z } from "zod";
import { opportunityTypeSchema } from "../opportunity/opportunity-enums.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import { searchQuerySchema } from "../shared/search.ts";
import { SORT_DIRECTION, sortDirectionSchema } from "../shared/sort.ts";
import { sourceIdSchema } from "../source/source.ts";
import { businessCategorySchema } from "../taxonomy/business-categories.ts";
import { industrySchema } from "../taxonomy/categories.ts";
import { countryCodeSchema } from "../taxonomy/countries.ts";
import {
	ENTITY_SORT,
	entityKindSchema,
	entityModerationSchema,
	entitySortSchema,
	identifierSchemeSchema,
} from "./entity-enums.ts";
import { signalValuesSchema } from "./signals.ts";

const dateTimeSchema = z.iso.datetime();

export const entityIdentifierSchema = z.object({
	scheme: identifierSchemeSchema,
	value: z.string(),
});
export type TEntityIdentifier = z.infer<typeof entityIdentifierSchema>;

export const entityObservationSchema = z.object({
	id: z.uuid(),
	sourceId: z.string(),
	sourceName: z.string(),
	attribution: z.string().nullable(),
	url: z.string().nullable(),
	firstSeenAt: dateTimeSchema,
	lastSeenAt: dateTimeSchema,
	expiresAt: dateTimeSchema.nullable(),
});
export type TEntityObservation = z.infer<typeof entityObservationSchema>;

export const entityPostingSchema = z.object({
	id: z.uuid(),
	title: z.string(),
	type: opportunityTypeSchema,
	publishedAt: dateTimeSchema.nullable(),
	url: z.string(),
});
export type TEntityPosting = z.infer<typeof entityPostingSchema>;

export const entitySummarySchema = z.object({
	id: z.uuid(),
	kind: entityKindSchema,
	name: z.string(),
	summary: z.string().nullable(),
	websiteUrl: z.string().nullable(),
	domain: z.string().nullable(),
	country: countryCodeSchema.nullable(),
	region: z.string().nullable(),
	locality: z.string().nullable(),
	address: z.string().nullable(),
	latitude: z.number().nullable(),
	longitude: z.number().nullable(),
	categories: z.array(businessCategorySchema),
	industry: industrySchema.nullable(),
	signals: signalValuesSchema,
	sourceCount: z.number().int().min(0),
	observationCount: z.number().int().min(0),
	firstSeenAt: dateTimeSchema,
	lastSeenAt: dateTimeSchema,
	enrichedAt: dateTimeSchema.nullable(),
	hidden: z.boolean(),
	updatedAt: dateTimeSchema,
});
export type TEntitySummary = z.infer<typeof entitySummarySchema>;

export const entityDetailSchema = entitySummarySchema.extend({
	phone: z.string().nullable(),
	email: z.string().nullable(),
	identifiers: z.array(entityIdentifierSchema),
	observations: z.array(entityObservationSchema),
	postings: z.array(entityPostingSchema),
});
export type TEntityDetail = z.infer<typeof entityDetailSchema>;

export const entityListInputSchema = paginationSchema.extend({
	kind: entityKindSchema.optional(),
	search: searchQuerySchema.optional(),
	country: countryCodeSchema.optional(),
	category: businessCategorySchema.optional(),
	sourceId: sourceIdSchema.optional(),
	hidden: z.boolean().optional(),
	sortBy: entitySortSchema.default(ENTITY_SORT.UPDATED),
	sortDir: sortDirectionSchema.default(SORT_DIRECTION.DESC),
});
export type TEntityListInput = z.infer<typeof entityListInputSchema>;

export const entityListSchema = paginated(entitySummarySchema);
export type TEntityList = z.infer<typeof entityListSchema>;

export const entityIdInputSchema = z.object({ id: z.uuid() });
export type TEntityIdInput = z.infer<typeof entityIdInputSchema>;

export const entityModerateInputSchema = z.object({
	id: z.uuid(),
	action: entityModerationSchema,
});
export type TEntityModerateInput = z.infer<typeof entityModerateInputSchema>;
