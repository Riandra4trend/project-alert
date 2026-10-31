import {
	careerProfileSchema,
	careerProfileUpdateInputSchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const profileContract = {
	get: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.CAREER_PROFILE })
		.output(careerProfileSchema),

	update: oc
		.route({ method: HTTP_METHOD.PUT, path: ROUTE_PATH.CAREER_PROFILE })
		.input(careerProfileUpdateInputSchema)
		.output(careerProfileSchema),
};
