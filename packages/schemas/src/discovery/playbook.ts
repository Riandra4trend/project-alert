import { z } from "zod";
import { subjectKindSchema } from "../entity/entity-enums.ts";
import { signalSchema } from "../entity/signals.ts";
import { discoveryCriteriaSchema } from "./criteria.ts";
import { playbookSchema } from "./discovery-enums.ts";

export const discoveryPlaybookSchema = z.object({
	key: playbookSchema,
	subjects: z.array(subjectKindSchema),
	criteria: discoveryCriteriaSchema,
	signals: z.array(signalSchema),
});
export type TDiscoveryPlaybook = z.infer<typeof discoveryPlaybookSchema>;

export const discoveryPlaybookListSchema = z.object({
	items: z.array(discoveryPlaybookSchema),
});
export type TDiscoveryPlaybookList = z.infer<
	typeof discoveryPlaybookListSchema
>;
