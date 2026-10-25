import {
	opportunityAdminListInputSchema,
	opportunityAdminListSchema,
	opportunityAdminSchema,
	opportunityDetailSchema,
	opportunityFacetsInputSchema,
	opportunityFacetsSchema,
	opportunityIdInputSchema,
	opportunityListInputSchema,
	opportunityListSchema,
	opportunityModerateInputSchema,
	opportunitySaveInputSchema,
	opportunityStatsSchema,
	opportunityUnsaveInputSchema,
	savedOpportunityListInputSchema,
	savedOpportunityListSchema,
	savedOpportunitySchema,
	savedSearchCreateInputSchema,
	savedSearchIdInputSchema,
	savedSearchListSchema,
	savedSearchSchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { z } from "zod";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const opportunityContract = {
	list: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.OPPORTUNITIES })
		.input(opportunityListInputSchema)
		.output(opportunityListSchema),

	get: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.OPPORTUNITY })
		.input(opportunityIdInputSchema)
		.output(opportunityDetailSchema),

	facets: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.OPPORTUNITY_FACETS })
		.input(opportunityFacetsInputSchema)
		.output(opportunityFacetsSchema),

	saved: {
		list: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.SAVED_OPPORTUNITIES })
			.input(savedOpportunityListInputSchema)
			.output(savedOpportunityListSchema),

		add: oc
			.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.SAVED_OPPORTUNITIES })
			.input(opportunitySaveInputSchema)
			.output(savedOpportunitySchema),

		remove: oc
			.route({ method: HTTP_METHOD.DELETE, path: ROUTE_PATH.SAVED_OPPORTUNITY })
			.input(opportunityUnsaveInputSchema)
			.output(z.object({ opportunityId: z.uuid() })),
	},

	searches: {
		list: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.SAVED_SEARCHES })
			.output(savedSearchListSchema),

		create: oc
			.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.SAVED_SEARCHES })
			.input(savedSearchCreateInputSchema)
			.output(savedSearchSchema),

		remove: oc
			.route({ method: HTTP_METHOD.DELETE, path: ROUTE_PATH.SAVED_SEARCH })
			.input(savedSearchIdInputSchema)
			.output(z.object({ id: z.uuid() })),
	},

	admin: {
		list: oc
			.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_OPPORTUNITIES })
			.input(opportunityAdminListInputSchema)
			.output(opportunityAdminListSchema),

		moderate: oc
			.route({
				method: HTTP_METHOD.POST,
				path: ROUTE_PATH.ADMIN_OPPORTUNITY_MODERATION,
			})
			.input(opportunityModerateInputSchema)
			.output(opportunityAdminSchema),

		stats: oc
			.route({
				method: HTTP_METHOD.GET,
				path: ROUTE_PATH.ADMIN_OPPORTUNITY_STATS,
			})
			.output(opportunityStatsSchema),
	},
};
