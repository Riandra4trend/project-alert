import { Layer } from "effect";
import { planCatalogEnsure } from "#/subscription/application/plan-catalog-ensure.ts";
import { subscriptionExpire } from "#/subscription/application/subscription-expire.ts";
import { billingEventRepoLayer } from "#/subscription/infrastructure/billing-event-repository.ts";
import { billingProvidersLayer } from "#/subscription/infrastructure/billing-providers.ts";
import { checkoutSessionRepoLayer } from "#/subscription/infrastructure/checkout-session-repository.ts";
import { entitlementServiceLayer } from "#/subscription/infrastructure/entitlement-service.ts";
import { planRepoLayer } from "#/subscription/infrastructure/plan-repository.ts";
import { subscriptionRepoLayer } from "#/subscription/infrastructure/subscription-repository.ts";
import { billingWebhookMount } from "#/subscription/presentation/billing-webhook-mount.ts";
import { subscriptionRouterBuild } from "#/subscription/presentation/subscription-router.ts";

export {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/domain/entitlement.ts";
export type { TBillingWebhookMountDeps } from "#/subscription/presentation/billing-webhook-mount.ts";

const repositoryLayer = Layer.mergeAll(
	planRepoLayer,
	subscriptionRepoLayer,
	billingEventRepoLayer,
	checkoutSessionRepoLayer,
	billingProvidersLayer,
);

const subscriptionLayer = entitlementServiceLayer.pipe(
	Layer.provideMerge(repositoryLayer),
);

export const subscriptionModule: {
	layer: typeof subscriptionLayer;
	routerBuild: typeof subscriptionRouterBuild;
	planCatalogEnsure: typeof planCatalogEnsure;
	webhookMount: typeof billingWebhookMount;
	expire: typeof subscriptionExpire;
} = {
	layer: subscriptionLayer,
	routerBuild: subscriptionRouterBuild,
	planCatalogEnsure,
	webhookMount: billingWebhookMount,
	expire: subscriptionExpire,
};
