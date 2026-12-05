import type { ContractRouterClient } from "@orpc/contract";
import { activityContract } from "./activity.ts";
import { discoveryContract } from "./discovery.ts";
import { entityContract } from "./entity.ts";
import { healthContract } from "./health.ts";
import { matchContract } from "./match.ts";
import { meContract } from "./me.ts";
import { newsletterContract } from "./newsletter.ts";
import { noteContract } from "./note.ts";
import { notificationContract } from "./notification.ts";
import { opportunityContract } from "./opportunity.ts";
import { permissionContract } from "./permission.ts";
import { profileContract } from "./profile.ts";
import { roleContract } from "./role.ts";
import { sourceContract } from "./source.ts";
import { subscriptionContract } from "./subscription.ts";
import { userContract } from "./user.ts";

export { API_BASE_PATH, apiPathOf } from "./api-paths.ts";
export { HTTP_METHOD, type THttpMethod } from "./http-methods.ts";
export { ROUTE_PATH, type TRoutePath } from "./route-paths.ts";
export {
	WEB_BASE_PATH,
	WEB_QUERY,
	WEB_ROUTE,
	webPathOf,
} from "./web-paths.ts";

export const appContract = {
	health: healthContract,
	me: meContract,
	note: noteContract,
	user: userContract,
	role: roleContract,
	permission: permissionContract,
	activity: activityContract,
	newsletter: newsletterContract,
	opportunity: opportunityContract,
	source: sourceContract,
	profile: profileContract,
	subscription: subscriptionContract,
	match: matchContract,
	notification: notificationContract,
	discovery: discoveryContract,
	entity: entityContract,
};

export type TAppContract = typeof appContract;

export type TAppRouterClient = ContractRouterClient<TAppContract>;
