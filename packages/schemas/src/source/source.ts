import { z } from "zod";
import { opportunityTypeSchema } from "../opportunity/opportunity-enums.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import {
	accessMethodSchema,
	runErrorKindSchema,
	runStatusSchema,
	runTriggerSchema,
	sourceCategorySchema,
	sourceHealthSchema,
	sourceStatusSchema,
} from "./source-enums.ts";
import {
	sourceCapabilitiesSchema,
	sourceEditableSettingSchema,
	sourceSettingsSchema,
} from "./source-capabilities.ts";

const dateTimeSchema = z.iso.datetime();

export const SOURCE_LIMIT = {
	INTERVAL_MIN: 15,
	INTERVAL_MAX: 10_080,
	PAGES_MAX: 50,
	RECORDS_MAX: 5_000,
	CONCURRENCY_MAX: 4,
	RATE_PER_MINUTE_MAX: 120,
	TIMEOUT_MIN_MS: 1_000,
	TIMEOUT_MAX_MS: 60_000,
	FAILURE_THRESHOLD_MAX: 20,
} as const;

export const SOURCE_CONFIG_FIELD = {
	ENABLED: "enabled",
	INTERVAL_MINUTES: "intervalMinutes",
	MAX_PAGES: "maxPages",
	MAX_RECORDS: "maxRecords",
	CONCURRENCY: "concurrency",
	RATE_LIMIT_PER_MINUTE: "rateLimitPerMinute",
	TIMEOUT_MS: "timeoutMs",
	FAILURE_THRESHOLD: "failureThreshold",
} as const;
export type TSourceConfigField =
	(typeof SOURCE_CONFIG_FIELD)[keyof typeof SOURCE_CONFIG_FIELD];

export const sourceIdSchema = z
	.string()
	.min(1)
	.max(64)
	.regex(/^[a-z0-9][a-z0-9-]*$/);

export const sourcePublicSchema = z.object({
	id: sourceIdSchema,
	name: z.string(),
	category: sourceCategorySchema,
	opportunityTypes: z.array(opportunityTypeSchema),
	websiteUrl: z.url(),
	attribution: z.string().nullable(),
	capabilities: sourceCapabilitiesSchema,
});
export type TSourcePublic = z.infer<typeof sourcePublicSchema>;

export const sourceSchema = sourcePublicSchema.extend({
	listingUrl: z.url().nullable(),
	accessMethod: accessMethodSchema,
	adapter: z.string(),
	termsUrl: z.url().nullable(),
	enabled: z.boolean(),
	status: sourceStatusSchema,
	health: sourceHealthSchema,
	intervalMinutes: z.number().int(),
	maxPages: z.number().int(),
	maxRecords: z.number().int(),
	concurrency: z.number().int(),
	rateLimitPerMinute: z.number().int(),
	timeoutMs: z.number().int(),
	failureThreshold: z.number().int(),
	config: z.record(z.string(), z.unknown()),
	credentialsRequired: z.boolean(),
	credentialsConfigured: z.boolean(),
	consecutiveFailures: z.number().int(),
	lastRunAt: dateTimeSchema.nullable(),
	lastSuccessAt: dateTimeSchema.nullable(),
	lastError: z.string().nullable(),
	nextRunAt: dateTimeSchema.nullable(),
	opportunityCount: z.number().int(),
	entityCount: z.number().int(),
	editableSettings: z.array(sourceEditableSettingSchema),
	runs7d: z.number().int(),
	successRate7d: z.number().min(0).max(1).nullable(),
	updatedAt: dateTimeSchema,
});
export type TSource = z.infer<typeof sourceSchema>;

export const sourceListSchema = z.object({ items: z.array(sourceSchema) });
export type TSourceList = z.infer<typeof sourceListSchema>;

export const sourcePublicListSchema = z.object({
	items: z.array(sourcePublicSchema),
});
export type TSourcePublicList = z.infer<typeof sourcePublicListSchema>;

export const sourceIdInputSchema = z.object({ id: sourceIdSchema });
export type TSourceIdInput = z.infer<typeof sourceIdInputSchema>;

export const sourceUpdateInputSchema = z.object({
	id: sourceIdSchema,
	enabled: z.boolean().optional(),
	intervalMinutes: z
		.number()
		.int()
		.min(SOURCE_LIMIT.INTERVAL_MIN)
		.max(SOURCE_LIMIT.INTERVAL_MAX)
		.optional(),
	maxPages: z.number().int().min(1).max(SOURCE_LIMIT.PAGES_MAX).optional(),
	maxRecords: z.number().int().min(1).max(SOURCE_LIMIT.RECORDS_MAX).optional(),
	concurrency: z
		.number()
		.int()
		.min(1)
		.max(SOURCE_LIMIT.CONCURRENCY_MAX)
		.optional(),
	rateLimitPerMinute: z
		.number()
		.int()
		.min(1)
		.max(SOURCE_LIMIT.RATE_PER_MINUTE_MAX)
		.optional(),
	timeoutMs: z
		.number()
		.int()
		.min(SOURCE_LIMIT.TIMEOUT_MIN_MS)
		.max(SOURCE_LIMIT.TIMEOUT_MAX_MS)
		.optional(),
	failureThreshold: z
		.number()
		.int()
		.min(1)
		.max(SOURCE_LIMIT.FAILURE_THRESHOLD_MAX)
		.optional(),
	settings: sourceSettingsSchema.optional(),
});
export type TSourceUpdateInput = z.infer<typeof sourceUpdateInputSchema>;

export const sourceRunSchema = z.object({
	id: z.uuid(),
	sourceId: sourceIdSchema,
	sourceName: z.string(),
	trigger: runTriggerSchema,
	status: runStatusSchema,
	startedAt: dateTimeSchema.nullable(),
	finishedAt: dateTimeSchema.nullable(),
	durationMs: z.number().int().nullable(),
	pagesFetched: z.number().int(),
	requestsMade: z.number().int(),
	itemsSeen: z.number().int(),
	itemsCreated: z.number().int(),
	itemsUpdated: z.number().int(),
	itemsUnchanged: z.number().int(),
	itemsInvalid: z.number().int(),
	errorKind: runErrorKindSchema.nullable(),
	errorMessage: z.string().nullable(),
	createdAt: dateTimeSchema,
});
export type TSourceRun = z.infer<typeof sourceRunSchema>;

export const sourceRunListInputSchema = paginationSchema.extend({
	sourceId: sourceIdSchema.optional(),
	status: runStatusSchema.optional(),
});
export type TSourceRunListInput = z.infer<typeof sourceRunListInputSchema>;

export const sourceRunListSchema = paginated(sourceRunSchema);
export type TSourceRunList = z.infer<typeof sourceRunListSchema>;
