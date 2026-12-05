import {
	collectionQueryListInputSchema,
	collectionQueryListSchema,
	sourceIdInputSchema,
	sourceListSchema,
	sourcePublicListSchema,
	sourceRunListInputSchema,
	sourceRunListSchema,
	sourceRunSchema,
	sourceSchema,
	sourceUpdateInputSchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const sourceContract = {
	publicList: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.SOURCES })
		.output(sourcePublicListSchema),

	list: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_SOURCES })
		.output(sourceListSchema),

	get: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_SOURCE })
		.input(sourceIdInputSchema)
		.output(sourceSchema),

	update: oc
		.route({ method: HTTP_METHOD.PATCH, path: ROUTE_PATH.ADMIN_SOURCE })
		.input(sourceUpdateInputSchema)
		.output(sourceSchema),

	run: oc
		.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.ADMIN_SOURCE_RUN })
		.input(sourceIdInputSchema)
		.output(sourceRunSchema),

	runs: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_SOURCE_RUNS })
		.input(sourceRunListInputSchema)
		.output(sourceRunListSchema),
	queries: oc
		.route({
			method: HTTP_METHOD.GET,
			path: ROUTE_PATH.ADMIN_COLLECTION_QUERIES,
		})
		.input(collectionQueryListInputSchema)
		.output(collectionQueryListSchema),
};
