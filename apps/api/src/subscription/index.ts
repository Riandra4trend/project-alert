import { Layer } from "effect";
import { subscriptionRouterBuild } from "#/subscription/presentation/subscription-router.ts";

export {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/domain/entitlement.ts";

const subscriptionLayer = Layer.empty;

export const subscriptionModule: {
	layer: typeof subscriptionLayer;
	routerBuild: typeof subscriptionRouterBuild;
} = {
	layer: subscriptionLayer,
	routerBuild: subscriptionRouterBuild,
};
