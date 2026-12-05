import { z } from "zod";
import { signalSchema } from "../entity/signals.ts";
import { discoveryCountSchema } from "./result.ts";

const countSchema = z.number().int().min(0);

export const discoverySignalShareSchema = z.object({
	signal: signalSchema,
	present: countSchema,
	absent: countSchema,
	unknown: countSchema,
});
export type TDiscoverySignalShare = z.infer<typeof discoverySignalShareSchema>;

export const discoveryInsightsSchema = z.object({
	searchId: z.uuid(),
	total: countSchema,
	byTier: z.array(discoveryCountSchema),
	byCategory: z.array(discoveryCountSchema),
	byLocality: z.array(discoveryCountSchema),
	bySource: z.array(discoveryCountSchema),
	signals: z.array(discoverySignalShareSchema),
});
export type TDiscoveryInsights = z.infer<typeof discoveryInsightsSchema>;
