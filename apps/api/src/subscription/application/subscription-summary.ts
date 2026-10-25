import { A } from "@mobily/ts-belt";
import type { TPlan, TSubscriptionSummary } from "@app/schemas";
import { Clock, Effect } from "effect";
import { effectivePlanOf } from "#/subscription/domain/entitlement-grant.ts";
import {
	PLAN_SCOPE,
	PlanRepo,
	type TPlanRepoId,
} from "#/subscription/domain/plan.ts";
import { planIsPaid } from "#/subscription/domain/plan-catalog.ts";
import {
	subscriptionEffectiveStatus,
	subscriptionHasAccess,
} from "#/subscription/domain/subscription-access.ts";
import {
	SubscriptionRepo,
	type TSubscriptionRepoId,
	type TSubscriptionRow,
} from "#/subscription/domain/subscription.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const toSubscriptionSummary = (
	subscription: TSubscriptionRow | null,
	plans: readonly TPlan[],
	nowMs: number,
): TSubscriptionSummary => {
	const plan = effectivePlanOf(subscription, plans, nowMs);
	const hasAccess =
		subscription !== null && subscriptionHasAccess(subscription, nowMs);
	const trialOffered = A.some(
		plans,
		(candidate): boolean =>
			candidate.active && planIsPaid(candidate) && candidate.trialDays > 0,
	);

	return {
		planCode: plan.code,
		planName: plan.name,
		status: subscriptionEffectiveStatus(subscription, nowMs),
		provider: subscription?.provider ?? null,
		currentPeriodEnd: subscription?.currentPeriodEnd?.toISOString() ?? null,
		trialEndsAt: subscription?.trialEndsAt?.toISOString() ?? null,
		cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd ?? false,
		trialAvailable:
			(subscription?.trialUsedAt ?? null) === null &&
			!hasAccess &&
			trialOffered,
		entitlements: plan.entitlements,
	};
};

export const subscriptionSummaryGet = Effect.fn("subscriptionSummaryGet")(
	function* (
		userId: string,
	): Effect.fn.Return<
		TSubscriptionSummary,
		EDatabase,
		TPlanRepoId | TSubscriptionRepoId
	> {
		const planRepo = yield* PlanRepo;
		const subscriptionRepo = yield* SubscriptionRepo;

		const plans = yield* planRepo.list(PLAN_SCOPE.ALL);
		const subscription = yield* subscriptionRepo.findByUserId(userId);
		const nowMs = yield* Clock.currentTimeMillis;

		return toSubscriptionSummary(subscription, plans, nowMs);
	},
);
