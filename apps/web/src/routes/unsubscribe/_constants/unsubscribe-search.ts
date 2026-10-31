import { WEB_QUERY } from "@app/contract";
import { z } from "zod";

export const unsubscribeSearchSchema = z.object({
	[WEB_QUERY.TOKEN]: z
		.union([z.string(), z.number().transform(String)])
		.optional(),
});
