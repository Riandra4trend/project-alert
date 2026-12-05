import { z } from "zod";
import { subjectKindSchema } from "../entity/entity-enums.ts";
import { discoveryCriteriaSchema } from "./criteria.ts";
import {
	DISCOVERY_LIMIT,
	interpretEngineSchema,
	playbookSchema,
	understoodKindSchema,
} from "./discovery-enums.ts";

export const discoveryInterpretInputSchema = z.object({
	instruction: z
		.string()
		.trim()
		.min(DISCOVERY_LIMIT.INSTRUCTION_MIN)
		.max(DISCOVERY_LIMIT.INSTRUCTION_MAX),
	playbook: playbookSchema.optional(),
});
export type TDiscoveryInterpretInput = z.infer<
	typeof discoveryInterpretInputSchema
>;

export const understoodSchema = z.object({
	kind: understoodKindSchema,
	value: z.string(),
});
export type TUnderstood = z.infer<typeof understoodSchema>;

export const discoverySourceOptionSchema = z.object({
	sourceId: z.string(),
	sourceName: z.string(),
	subjects: z.array(subjectKindSchema),
	available: z.boolean(),
});
export type TDiscoverySourceOption = z.infer<
	typeof discoverySourceOptionSchema
>;

export const discoveryInterpretSchema = z.object({
	name: z.string(),
	playbook: playbookSchema,
	criteria: discoveryCriteriaSchema,
	understood: z.array(understoodSchema),
	engine: interpretEngineSchema,
	sources: z.array(discoverySourceOptionSchema),
});
export type TDiscoveryInterpret = z.infer<typeof discoveryInterpretSchema>;
