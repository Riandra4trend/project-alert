import {
	entityDetailSchema,
	entityIdInputSchema,
	entityListInputSchema,
	entityListSchema,
	entityModerateInputSchema,
	entitySummarySchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const entityContract = {
	list: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_ENTITIES })
		.input(entityListInputSchema)
		.output(entityListSchema),
	get: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_ENTITY })
		.input(entityIdInputSchema)
		.output(entityDetailSchema),
	moderate: oc
		.route({
			method: HTTP_METHOD.POST,
			path: ROUTE_PATH.ADMIN_ENTITY_MODERATION,
		})
		.input(entityModerateInputSchema)
		.output(entitySummarySchema),
};
