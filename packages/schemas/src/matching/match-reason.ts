import { z } from "zod";

export const MATCH_REASON_KIND = {
	SKILLS: "skills",
	KEYWORDS: "keywords",
	TITLE: "title",
	CATEGORY: "category",
	INDUSTRY: "industry",
	SENIORITY: "seniority",
	REMOTE: "remote",
	LOCATION: "location",
	COMPENSATION: "compensation",
	FRESHNESS: "freshness",
} as const;

export type TMatchReasonKind =
	(typeof MATCH_REASON_KIND)[keyof typeof MATCH_REASON_KIND];

export const matchReasonKindSchema = z.enum(MATCH_REASON_KIND);

export const MATCH_REASON_VALUES_MAX = 5;

export const matchReasonSchema = z.object({
	kind: matchReasonKindSchema,
	values: z.array(z.string()).max(MATCH_REASON_VALUES_MAX),
	points: z.number().int().min(0).max(100),
});

export type TMatchReason = z.infer<typeof matchReasonSchema>;

export const MATCH_SCORE_MAX = 100;

export const matchScoreSchema = z.number().int().min(0).max(MATCH_SCORE_MAX);

export const opportunityMatchInfoSchema = z.object({
	score: matchScoreSchema,
	reasons: z.array(matchReasonSchema),
	missingSkills: z.array(z.string()),
});

export type TOpportunityMatchInfo = z.infer<typeof opportunityMatchInfoSchema>;
