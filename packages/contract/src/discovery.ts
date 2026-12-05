import {
	discoveryInsightsSchema,
	discoveryInterpretInputSchema,
	discoveryInterpretSchema,
	discoveryPlaybookListSchema,
	discoveryResultDetailSchema,
	discoveryResultIdInputSchema,
	discoveryResultListInputSchema,
	discoveryResultListSchema,
	discoveryResultSchema,
	discoveryResultUpdateInputSchema,
	discoverySearchCreateInputSchema,
	discoverySearchDetailSchema,
	discoverySearchIdInputSchema,
	discoverySearchListSchema,
	discoverySearchRunSchema,
	discoverySearchSchema,
	discoverySearchUpdateInputSchema,
	discoverySummarySchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { z } from "zod";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const discoveryContract = {
	playbooks: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.DISCOVERY_PLAYBOOKS })
		.output(discoveryPlaybookListSchema),
	interpret: oc
		.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.DISCOVERY_INTERPRET })
		.input(discoveryInterpretInputSchema)
		.output(discoveryInterpretSchema),
	summary: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.DISCOVERY_SUMMARY })
		.output(discoverySummarySchema),
	searches: {
		list: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.DISCOVERY_SEARCHES })
			.output(discoverySearchListSchema),
		get: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.DISCOVERY_SEARCH })
			.input(discoverySearchIdInputSchema)
			.output(discoverySearchDetailSchema),
		create: oc
			.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.DISCOVERY_SEARCHES })
			.input(discoverySearchCreateInputSchema)
			.output(discoverySearchSchema),
		update: oc
			.route({ method: HTTP_METHOD.PATCH, path: ROUTE_PATH.DISCOVERY_SEARCH })
			.input(discoverySearchUpdateInputSchema)
			.output(discoverySearchSchema),
		remove: oc
			.route({ method: HTTP_METHOD.DELETE, path: ROUTE_PATH.DISCOVERY_SEARCH })
			.input(discoverySearchIdInputSchema)
			.output(z.object({ id: z.uuid() })),
		run: oc
			.route({
				method: HTTP_METHOD.POST,
				path: ROUTE_PATH.DISCOVERY_SEARCH_RUNS,
			})
			.input(discoverySearchIdInputSchema)
			.output(discoverySearchRunSchema),
		insights: oc
			.route({
				method: HTTP_METHOD.GET,
				path: ROUTE_PATH.DISCOVERY_SEARCH_INSIGHTS,
			})
			.input(discoverySearchIdInputSchema)
			.output(discoveryInsightsSchema),
	},
	results: {
		list: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.DISCOVERY_RESULTS })
			.input(discoveryResultListInputSchema)
			.output(discoveryResultListSchema),
		get: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.DISCOVERY_RESULT })
			.input(discoveryResultIdInputSchema)
			.output(discoveryResultDetailSchema),
		update: oc
			.route({ method: HTTP_METHOD.PATCH, path: ROUTE_PATH.DISCOVERY_RESULT })
			.input(discoveryResultUpdateInputSchema)
			.output(discoveryResultSchema),
	},
};
