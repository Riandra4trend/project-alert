import { z } from "zod";
import { opportunitySummarySchema } from "../opportunity/opportunity.ts";
import { opportunityTypeSchema } from "../opportunity/opportunity-enums.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import { matchReasonSchema, matchScoreSchema } from "./match-reason.ts";

export const MATCH_FEEDBACK = {
	RELEVANT: "relevant",
	NOT_RELEVANT: "not_relevant",
} as const;
export type TMatchFeedback =
	(typeof MATCH_FEEDBACK)[keyof typeof MATCH_FEEDBACK];
export const matchFeedbackSchema = z.enum(MATCH_FEEDBACK);

export const matchSchema = z.object({
	id: z.uuid(),
	opportunity: opportunitySummarySchema,
	score: matchScoreSchema,
	reasons: z.array(matchReasonSchema),
	missingSkills: z.array(z.string()),
	feedback: matchFeedbackSchema.nullable(),
	createdAt: z.iso.datetime(),
});
export type TMatch = z.infer<typeof matchSchema>;

export const matchListInputSchema = paginationSchema.extend({
	type: opportunityTypeSchema.optional(),
	minScore: matchScoreSchema.optional(),
});
export type TMatchListInput = z.infer<typeof matchListInputSchema>;

export const matchListSchema = paginated(matchSchema);
export type TMatchList = z.infer<typeof matchListSchema>;

export const matchFeedbackInputSchema = z.object({
	id: z.uuid(),
	feedback: matchFeedbackSchema.nullable(),
});
export type TMatchFeedbackInput = z.infer<typeof matchFeedbackInputSchema>;

export const matchSummarySchema = z.object({
	total: z.number().int().min(0),
	last7Days: z.number().int().min(0),
	jobs: z.number().int().min(0),
	projects: z.number().int().min(0),
	alertsEnabled: z.boolean(),
});
export type TMatchSummary = z.infer<typeof matchSummarySchema>;
