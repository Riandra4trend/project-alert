import { z } from "zod";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import { searchQuerySchema } from "../shared/search.ts";
import { SORT_DIRECTION, sortDirectionSchema } from "../shared/sort.ts";
import { opportunitySummarySchema } from "./opportunity.ts";
import {
	dataQualitySchema,
	opportunityStatusSchema,
	opportunityTypeSchema,
	qualityIssueSchema,
} from "./opportunity-enums.ts";
import { SOURCE_ID_MAX } from "./opportunity-list.ts";

export const OPPORTUNITY_MODERATION = {
	HIDE: "hide",
	UNHIDE: "unhide",
	MARK_CLOSED: "mark_closed",
	MARK_ACTIVE: "mark_active",
	UNLINK_DUPLICATE: "unlink_duplicate",
} as const;
export type TOpportunityModeration =
	(typeof OPPORTUNITY_MODERATION)[keyof typeof OPPORTUNITY_MODERATION];
export const opportunityModerationSchema = z.enum(OPPORTUNITY_MODERATION);

export const OPPORTUNITY_ADMIN_SORT = {
	FIRST_SEEN_AT: "firstSeenAt",
	LAST_SEEN_AT: "lastSeenAt",
	PUBLISHED_AT: "publishedAt",
} as const;
export type TOpportunityAdminSort =
	(typeof OPPORTUNITY_ADMIN_SORT)[keyof typeof OPPORTUNITY_ADMIN_SORT];

export const MATCH_STATUS = {
	PENDING: "pending",
	DONE: "done",
	SKIPPED: "skipped",
} as const;
export type TMatchStatus = (typeof MATCH_STATUS)[keyof typeof MATCH_STATUS];
export const matchStatusSchema = z.enum(MATCH_STATUS);

export const opportunityAdminListInputSchema = paginationSchema.extend({
	search: searchQuerySchema.optional(),
	type: opportunityTypeSchema.optional(),
	sourceId: z.string().max(SOURCE_ID_MAX).optional(),
	status: opportunityStatusSchema.optional(),
	quality: dataQualitySchema.optional(),
	hidden: z.boolean().optional(),
	duplicatesOnly: z.boolean().optional(),
	sortBy: z
		.enum(OPPORTUNITY_ADMIN_SORT)
		.default(OPPORTUNITY_ADMIN_SORT.FIRST_SEEN_AT),
	sortDir: sortDirectionSchema.default(SORT_DIRECTION.DESC),
});
export type TOpportunityAdminListInput = z.infer<
	typeof opportunityAdminListInputSchema
>;

export const opportunityAdminSchema = opportunitySummarySchema.extend({
	sourceOpportunityId: z.string(),
	hidden: z.boolean(),
	qualityIssues: z.array(qualityIssueSchema),
	duplicateOfId: z.uuid().nullable(),
	matchStatus: matchStatusSchema,
	lastVerifiedAt: z.iso.datetime(),
});
export type TOpportunityAdmin = z.infer<typeof opportunityAdminSchema>;

export const opportunityAdminListSchema = paginated(opportunityAdminSchema);
export type TOpportunityAdminList = z.infer<typeof opportunityAdminListSchema>;

export const opportunityModerateInputSchema = z.object({
	id: z.uuid(),
	action: opportunityModerationSchema,
});
export type TOpportunityModerateInput = z.infer<
	typeof opportunityModerateInputSchema
>;

const sourceCountSchema = z.object({
	sourceId: z.string(),
	sourceName: z.string(),
	count: z.number().int().min(0),
});

export const opportunityStatsSchema = z.object({
	total: z.number().int().min(0),
	active: z.number().int().min(0),
	jobs: z.number().int().min(0),
	projects: z.number().int().min(0),
	newLast24h: z.number().int().min(0),
	duplicates: z.number().int().min(0),
	suspect: z.number().int().min(0),
	hidden: z.number().int().min(0),
	pendingMatch: z.number().int().min(0),
	bySource: z.array(sourceCountSchema),
});
export type TOpportunityStats = z.infer<typeof opportunityStatsSchema>;
