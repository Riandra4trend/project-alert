import { z } from "zod";
import { runStatusSchema } from "../source/source-enums.ts";
import { discoveryCriteriaSchema } from "./criteria.ts";
import {
	DISCOVERY_LIMIT,
	monitorFrequencySchema,
	playbookSchema,
	searchStateSchema,
	searchStatusSchema,
} from "./discovery-enums.ts";

const dateTimeSchema = z.iso.datetime();
const countSchema = z.number().int().min(0);

export const discoverySearchNameSchema = z
	.string()
	.trim()
	.min(1)
	.max(DISCOVERY_LIMIT.NAME_MAX);

export const discoveryInstructionSchema = z
	.string()
	.trim()
	.min(DISCOVERY_LIMIT.INSTRUCTION_MIN)
	.max(DISCOVERY_LIMIT.INSTRUCTION_MAX);

export const discoverySearchSchema = z.object({
	id: z.uuid(),
	name: z.string(),
	playbook: playbookSchema,
	instruction: z.string().nullable(),
	criteria: discoveryCriteriaSchema,
	monitor: monitorFrequencySchema,
	alertsEnabled: z.boolean(),
	status: searchStatusSchema,
	state: searchStateSchema,
	resultCount: countSchema,
	newCount: countSchema,
	hotCount: countSchema,
	lastRunAt: dateTimeSchema.nullable(),
	nextRunAt: dateTimeSchema.nullable(),
	createdAt: dateTimeSchema,
	updatedAt: dateTimeSchema,
});
export type TDiscoverySearch = z.infer<typeof discoverySearchSchema>;

export const discoveryQueryViewSchema = z.object({
	id: z.uuid(),
	sourceId: z.string(),
	sourceName: z.string(),
	attribution: z.string().nullable(),
	status: runStatusSchema,
	resultCount: countSchema,
	collectedAt: dateTimeSchema.nullable(),
	freshUntil: dateTimeSchema.nullable(),
	errorMessage: z.string().nullable(),
});
export type TDiscoveryQueryView = z.infer<typeof discoveryQueryViewSchema>;

export const discoverySearchDetailSchema = discoverySearchSchema.extend({
	queries: z.array(discoveryQueryViewSchema),
});
export type TDiscoverySearchDetail = z.infer<
	typeof discoverySearchDetailSchema
>;

export const discoverySearchListSchema = z.object({
	items: z.array(discoverySearchSchema),
	limit: countSchema,
	monitoringAllowed: z.boolean(),
});
export type TDiscoverySearchList = z.infer<typeof discoverySearchListSchema>;

export const discoverySearchCreateInputSchema = z.object({
	name: discoverySearchNameSchema,
	instruction: discoveryInstructionSchema.nullable(),
	playbook: playbookSchema,
	criteria: discoveryCriteriaSchema,
	monitor: monitorFrequencySchema,
	alertsEnabled: z.boolean(),
});
export type TDiscoverySearchCreateInput = z.infer<
	typeof discoverySearchCreateInputSchema
>;

export const discoverySearchUpdateInputSchema = z.object({
	id: z.uuid(),
	name: discoverySearchNameSchema.optional(),
	instruction: discoveryInstructionSchema.nullable().optional(),
	playbook: playbookSchema.optional(),
	criteria: discoveryCriteriaSchema.optional(),
	monitor: monitorFrequencySchema.optional(),
	alertsEnabled: z.boolean().optional(),
	status: searchStatusSchema.optional(),
});
export type TDiscoverySearchUpdateInput = z.infer<
	typeof discoverySearchUpdateInputSchema
>;

export const discoverySearchIdInputSchema = z.object({ id: z.uuid() });
export type TDiscoverySearchIdInput = z.infer<
	typeof discoverySearchIdInputSchema
>;

export const discoverySearchRunSchema = z.object({
	id: z.uuid(),
	state: searchStateSchema,
	queued: countSchema,
	reused: countSchema,
	evaluated: countSchema,
	results: countSchema,
});
export type TDiscoverySearchRun = z.infer<typeof discoverySearchRunSchema>;
