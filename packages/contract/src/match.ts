import {
	matchFeedbackInputSchema,
	matchFeedbackSchema,
	matchListInputSchema,
	matchListSchema,
	matchSummarySchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { z } from "zod";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const matchContract = {
	list: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ME_MATCHES })
		.input(matchListInputSchema)
		.output(matchListSchema),

	summary: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ME_MATCH_SUMMARY })
		.output(matchSummarySchema),

	feedback: oc
		.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.ME_MATCH_FEEDBACK })
		.input(matchFeedbackInputSchema)
		.output(
			z.object({ id: z.uuid(), feedback: matchFeedbackSchema.nullable() }),
		),
};
