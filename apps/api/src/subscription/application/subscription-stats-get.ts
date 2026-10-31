import { A, D, pipe } from "@mobily/ts-belt";
import {
	PLAN_CODE,
	SUBSCRIPTION_STATUS,
	type TSubscriptionStats,
} from "@app/schemas";
import { Clock, Effect } from "effect";
import { planResolve } from "#/subscription/domain/entitlement-grant.ts";
import {
	PLAN_SCOPE,
	PlanRepo,
	type TPlanRepoId,
} from "#/subscription/domain/plan.ts";
import { BILLING_CURRENCY } from "#/subscription/domain/plan-catalog.ts";
import {
	monthlyCentsOf,
	SUBSCRIPTION_GRACE_MS,
} from "#/subscription/domain/subscription-access.ts";
import {
	SubscriptionRepo,
	type TSubscriptionAccessCount,
	type TSubscriptionCount,
	type TSubscriptionRepoId,
} from "#/subscription/domain/subscription.ts";
import type { EDatabase } from "#/shared/errors.ts";

const sumOf = (rows: readonly TSubscriptionAccessCount[]): number =>
	A.reduce(rows, 0, (total, row): number => total + row.count);

const isRecurring = (row: TSubscriptionAccessCount): boolean =>
	!row.cancelAtPeriodEnd &&
	(row.status === SUBSCRIPTION_STATUS.ACTIVE ||
		row.status === SUBSCRIPTION_STATUS.PAST_DUE);

export const subscriptionStatsGet = Effect.fn("subscriptionStatsGet")(
	function* (): Effect.fn.Return<
		TSubscriptionStats,
		EDatabase,
		TPlanRepoId | TSubscriptionRepoId
	> {
		const planRepo = yield* PlanRepo;
		const subscriptionRepo = yield* SubscriptionRepo;

		const nowMs = yield* Clock.currentTimeMillis;
		const [plans, raw] = yield* Effect.all([
			planRepo.list(PLAN_SCOPE.ALL),
			subscriptionRepo.stats(new Date(nowMs), SUBSCRIPTION_GRACE_MS),
		]);

		const trialing = sumOf(
			A.filter(
				raw.withAccess,
				(row): boolean => row.status === SUBSCRIPTION_STATUS.TRIALING,
			),
		);
		const entitledByPlan = A.groupBy(
			raw.withAccess,
			(row): string => row.planCode,
		);
		const paidCounts: readonly TSubscriptionCount[] = pipe(
			D.toPairs(entitledByPlan),
			A.map(
				([key, rows]): TSubscriptionCount => ({
					key,
					count: sumOf(rows ?? []),
				}),
			),
		);
		const entitled = sumOf(raw.withAccess);
		const monthlyRecurringCents = A.reduce(
			A.filter(raw.withAccess, isRecurring),
			0,
			(total, row): number => {
				const plan = planResolve(plans, row.planCode);
				return plan === null || plan.currency !== BILLING_CURRENCY
					? total
					: total + row.count * monthlyCentsOf(plan.priceCents, plan.interval);
			},
		);

		return {
			users: raw.users,
			byStatus: [...raw.byStatus],
			byPlan: [
				{ key: PLAN_CODE.FREE, count: Math.max(0, raw.users - entitled) },
				...paidCounts,
			],
			activePaid: entitled - trialing,
			trialing,
			monthlyRecurringCents,
			currency: BILLING_CURRENCY,
			billingEventsFailed: raw.billingEventsFailed,
		};
	},
);
