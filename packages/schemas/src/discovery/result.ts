import { z } from "zod";
import { entityDetailSchema } from "../entity/entity.ts";
import { subjectKindSchema } from "../entity/entity-enums.ts";
import { signalSchema, signalValuesSchema } from "../entity/signals.ts";
import {
	opportunityTypeSchema,
	remoteTypeSchema,
} from "../opportunity/opportunity-enums.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import { searchQuerySchema } from "../shared/search.ts";
import { SORT_DIRECTION, sortDirectionSchema } from "../shared/sort.ts";
import {
	DISCOVERY_LIMIT,
	nextActionSchema,
	playbookSchema,
	RESULT_SORT,
	reasonKindSchema,
	resultSortSchema,
	resultStatusSchema,
	resultTierSchema,
} from "./discovery-enums.ts";

const dateTimeSchema = z.iso.datetime();
const REASON_VALUE_MAX = 100;
const REASON_POINTS_MAX = 100;
const RECENT_MAX = 5;

const reasonValueSchema = z.string().max(REASON_VALUE_MAX);
const scoreSchema = z.number().int().min(0).max(DISCOVERY_LIMIT.SCORE_MAX);

export const discoveryReasonSchema = z.object({
	kind: reasonKindSchema,
	signal: signalSchema.nullable(),
	values: z.array(reasonValueSchema).max(DISCOVERY_LIMIT.VALUES_MAX),
	points: z.number().int().min(-REASON_POINTS_MAX).max(REASON_POINTS_MAX),
});
export type TDiscoveryReason = z.infer<typeof discoveryReasonSchema>;

export const discoveryActionSchema = z.object({
	action: nextActionSchema,
	values: z.array(reasonValueSchema).max(DISCOVERY_LIMIT.ACTIONS_MAX),
});
export type TDiscoveryAction = z.infer<typeof discoveryActionSchema>;

export const discoverySubjectSchema = z.object({
	kind: subjectKindSchema,
	id: z.uuid(),
	name: z.string(),
	subtitle: z.string().nullable(),
	url: z.string().nullable(),
	location: z.string().nullable(),
	categories: z.array(z.string()),
	signals: signalValuesSchema,
	sourceNames: z.array(z.string()),
});
export type TDiscoverySubject = z.infer<typeof discoverySubjectSchema>;

export const discoveryResultSchema = z.object({
	id: z.uuid(),
	searchId: z.uuid(),
	searchName: z.string(),
	playbook: playbookSchema,
	subject: discoverySubjectSchema,
	score: scoreSchema,
	tier: resultTierSchema,
	reasons: z.array(discoveryReasonSchema),
	actions: z.array(discoveryActionSchema),
	status: resultStatusSchema,
	notes: z.string().nullable(),
	isNew: z.boolean(),
	firstFoundAt: dateTimeSchema,
	scoredAt: dateTimeSchema,
	statusChangedAt: dateTimeSchema.nullable(),
});
export type TDiscoveryResult = z.infer<typeof discoveryResultSchema>;

export const discoveryPostingSchema = z.object({
	id: z.uuid(),
	title: z.string(),
	type: opportunityTypeSchema,
	organizationName: z.string().nullable(),
	url: z.string(),
	applyUrl: z.string().nullable(),
	publishedAt: dateTimeSchema.nullable(),
	locationText: z.string().nullable(),
	remoteType: remoteTypeSchema,
	compensationText: z.string().nullable(),
	sourceName: z.string(),
});
export type TDiscoveryPosting = z.infer<typeof discoveryPostingSchema>;

export const discoveryResultDetailSchema = discoveryResultSchema.extend({
	entity: entityDetailSchema.nullable(),
	posting: discoveryPostingSchema.nullable(),
});
export type TDiscoveryResultDetail = z.infer<
	typeof discoveryResultDetailSchema
>;

export const discoveryResultListInputSchema = paginationSchema.extend({
	searchId: z.uuid().optional(),
	status: resultStatusSchema.optional(),
	tier: resultTierSchema.optional(),
	subjectKind: subjectKindSchema.optional(),
	search: searchQuerySchema.optional(),
	sortBy: resultSortSchema.default(RESULT_SORT.SCORE),
	sortDir: sortDirectionSchema.default(SORT_DIRECTION.DESC),
});
export type TDiscoveryResultListInput = z.infer<
	typeof discoveryResultListInputSchema
>;

export const discoveryResultListSchema = paginated(discoveryResultSchema);
export type TDiscoveryResultList = z.infer<typeof discoveryResultListSchema>;

export const discoveryResultIdInputSchema = z.object({ id: z.uuid() });
export type TDiscoveryResultIdInput = z.infer<
	typeof discoveryResultIdInputSchema
>;

export const discoveryResultUpdateInputSchema = z.object({
	id: z.uuid(),
	status: resultStatusSchema.optional(),
	notes: z.string().max(DISCOVERY_LIMIT.NOTES_MAX).nullable().optional(),
});
export type TDiscoveryResultUpdateInput = z.infer<
	typeof discoveryResultUpdateInputSchema
>;

export const discoveryCountSchema = z.object({
	key: z.string(),
	count: z.number().int().min(0),
});
export type TDiscoveryCount = z.infer<typeof discoveryCountSchema>;

export const discoverySummarySchema = z.object({
	searches: z.number().int().min(0),
	monitored: z.number().int().min(0),
	newResults: z.number().int().min(0),
	byStatus: z.array(discoveryCountSchema),
	byTier: z.array(discoveryCountSchema),
	recent: z.array(discoveryResultSchema).max(RECENT_MAX),
});
export type TDiscoverySummary = z.infer<typeof discoverySummarySchema>;
