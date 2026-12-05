import { z } from "zod";
import { subjectKindSchema } from "../entity/entity-enums.ts";
import { signalSchema, signalValueSchema } from "../entity/signals.ts";
import { opportunityTypeSchema } from "../opportunity/opportunity-enums.ts";
import { geoScopeSchema } from "../shared/geo-scope.ts";
import { businessCategorySchema } from "../taxonomy/business-categories.ts";
import { industrySchema } from "../taxonomy/categories.ts";
import { skillSchema } from "../taxonomy/skills.ts";
import {
	DISCOVERY_LIMIT,
	signalModeSchema,
	signalOperatorSchema,
} from "./discovery-enums.ts";

const SUBJECTS_MAX = 3;
const POSTING_TYPES_MAX = 2;

export const discoveryTermSchema = z
	.string()
	.trim()
	.min(1)
	.max(DISCOVERY_LIMIT.TERM_MAX);

export const signalFilterSchema = z.object({
	signal: signalSchema,
	operator: signalOperatorSchema,
	value: signalValueSchema.nullable(),
	mode: signalModeSchema,
});
export type TSignalFilter = z.infer<typeof signalFilterSchema>;

export const discoveryCriteriaSchema = z.object({
	subjects: z.array(subjectKindSchema).min(1).max(SUBJECTS_MAX),
	keywords: z.array(discoveryTermSchema).max(DISCOVERY_LIMIT.TERMS_MAX),
	excludedKeywords: z.array(discoveryTermSchema).max(DISCOVERY_LIMIT.TERMS_MAX),
	categories: z
		.array(businessCategorySchema)
		.max(DISCOVERY_LIMIT.CATEGORIES_MAX),
	industries: z.array(industrySchema).max(DISCOVERY_LIMIT.INDUSTRIES_MAX),
	location: geoScopeSchema,
	postingTypes: z.array(opportunityTypeSchema).max(POSTING_TYPES_MAX),
	skills: z.array(skillSchema).max(DISCOVERY_LIMIT.SKILLS_MAX),
	remoteOnly: z.boolean(),
	signals: z.array(signalFilterSchema).max(DISCOVERY_LIMIT.SIGNALS_MAX),
	minScore: z.number().int().min(0).max(DISCOVERY_LIMIT.SCORE_MAX),
});
export type TDiscoveryCriteria = z.infer<typeof discoveryCriteriaSchema>;
