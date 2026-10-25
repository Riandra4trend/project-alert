import { A } from "@mobily/ts-belt";
import { PLAN_CODE, type TPlan } from "@app/schemas";
import type { TEntitlementGrant } from "#/subscription/domain/entitlement.ts";
import {
	FREE_PLAN,
	planCatalogFind,
} from "#/subscription/domain/plan-catalog.ts";
import {
	subscriptionEffectiveStatus,
	subscriptionHasAccess,
} from "#/subscription/domain/subscription-access.ts";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";

export const planResolve = (
	plans: readonly TPlan[],
	code: string,
): TPlan | null =>
	A.find(plans, (plan): boolean => plan.code === code) ?? planCatalogFind(code);

export const effectivePlanOf = (
	subscription: TSubscriptionState | null,
	plans: readonly TPlan[],
	nowMs: number,
): TPlan => {
	const freePlan = planResolve(plans, PLAN_CODE.FREE) ?? FREE_PLAN;
	const entitled =
		subscription !== null && subscriptionHasAccess(subscription, nowMs);

	return entitled
		? (planResolve(plans, subscription.planCode) ?? freePlan)
		: freePlan;
};

export const entitlementGrantOf = (
	userId: string | null,
	subscription: TSubscriptionState | null,
	plans: readonly TPlan[],
	nowMs: number,
): TEntitlementGrant => {
	const plan = effectivePlanOf(subscription, plans, nowMs);

	return {
		userId,
		planCode: plan.code,
		planName: plan.name,
		status: subscriptionEffectiveStatus(subscription, nowMs),
		entitlements: plan.entitlements,
	};
};
