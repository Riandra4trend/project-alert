import { z } from "zod";
import { discoveryTermSchema } from "../discovery/criteria.ts";
import { geoScopeSchema } from "../shared/geo-scope.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import { businessCategorySchema } from "../taxonomy/business-categories.ts";
import { sourceIdSchema } from "./source.ts";
import { runStatusSchema } from "./source-enums.ts";

const dateTimeSchema = z.iso.datetime();

export const COLLECTION_QUERY_LIMIT = { KEYWORDS_MAX: 10 } as const;

export const collectionQueryParamsSchema = z.object({
	keywords: z
		.array(discoveryTermSchema)
		.max(COLLECTION_QUERY_LIMIT.KEYWORDS_MAX),
	category: businessCategorySchema.nullable(),
	location: geoScopeSchema,
});
export type TCollectionQueryParams = z.infer<
	typeof collectionQueryParamsSchema
>;

export const collectionQuerySchema = z.object({
	id: z.uuid(),
	sourceId: sourceIdSchema,
	sourceName: z.string(),
	params: collectionQueryParamsSchema,
	status: runStatusSchema,
	resultCount: z.number().int().min(0),
	requestCount: z.number().int().min(0),
	lastRequestedAt: dateTimeSchema,
	collectedAt: dateTimeSchema.nullable(),
	freshUntil: dateTimeSchema.nullable(),
	errorMessage: z.string().nullable(),
	createdAt: dateTimeSchema,
});
export type TCollectionQuery = z.infer<typeof collectionQuerySchema>;

export const collectionQueryListInputSchema = paginationSchema.extend({
	sourceId: sourceIdSchema.optional(),
	status: runStatusSchema.optional(),
});
export type TCollectionQueryListInput = z.infer<
	typeof collectionQueryListInputSchema
>;

export const collectionQueryListSchema = paginated(collectionQuerySchema);
export type TCollectionQueryList = z.infer<typeof collectionQueryListSchema>;
