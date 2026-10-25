import { A } from "@mobily/ts-belt";
import { Clock, Effect, Layer } from "effect";
import {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementService,
} from "#/subscription/domain/entitlement.ts";
import { entitlementGrantOf } from "#/subscription/domain/entitlement-grant.ts";
import { PLAN_SCOPE, PlanRepo } from "#/subscription/domain/plan.ts";
import {
	SubscriptionRepo,
	type TSubscriptionRow,
} from "#/subscription/domain/subscription.ts";

export const entitlementServiceLayer = Layer.effect(
	EntitlementService,
	Effect.gen(function* () {
		const planRepo = yield* PlanRepo;
		const subscriptionRepo = yield* SubscriptionRepo;

		const forUser: TEntitlementService["forUser"] = (userId) =>
			Effect.gen(function* () {
				const plans = yield* planRepo.list(PLAN_SCOPE.ALL);
				const subscription =
					userId === null ? null : yield* subscriptionRepo.findByUserId(userId);
				const nowMs = yield* Clock.currentTimeMillis;
				return entitlementGrantOf(userId, subscription, plans, nowMs);
			});

		const forUsers: TEntitlementService["forUsers"] = (userIds) =>
			Effect.gen(function* () {
				const uniqueIds = A.uniq(userIds);
				const [plans, subscriptions] = yield* Effect.all([
					planRepo.list(PLAN_SCOPE.ALL),
					subscriptionRepo.findByUserIds(uniqueIds),
				]);
				const nowMs = yield* Clock.currentTimeMillis;
				const byUser = new Map(
					A.map(subscriptions, (row): readonly [string, TSubscriptionRow] => [
						row.userId,
						row,
					]),
				);
				return new Map(
					A.map(uniqueIds, (userId): readonly [string, TEntitlementGrant] => [
						userId,
						entitlementGrantOf(
							userId,
							byUser.get(userId) ?? null,
							plans,
							nowMs,
						),
					]),
				);
			});

		return EntitlementService.of({ forUser, forUsers });
	}),
);
