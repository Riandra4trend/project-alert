import { A } from "@mobily/ts-belt";
import { BILLING_EVENT_STATUS } from "@app/schemas";
import { count, eq } from "drizzle-orm";
import type {
	TSubscriptionCount,
	TSubscriptionStatsRaw,
} from "#/subscription/domain/subscription.ts";
import { subscriptionAccessWhere } from "#/subscription/infrastructure/subscription-access-where.ts";
import type { TDb } from "#/platform/db/client.ts";
import { user } from "#/platform/db/tables/auth.ts";
import { billingEvent } from "#/platform/db/tables/billing.ts";
import { subscription } from "#/platform/db/tables/subscription.ts";
import { dbActive } from "#/platform/db/transaction.ts";

export const subscriptionStatsQuery = async (
	db: TDb,
	now: Date,
	graceMs: number,
): Promise<TSubscriptionStatsRaw> => {
	const active = dbActive(db);
	const [[users], byStatus, withAccess, [failed]] = await Promise.all([
		active.select({ value: count() }).from(user),
		active
			.select({ key: subscription.status, count: count() })
			.from(subscription)
			.groupBy(subscription.status),
		active
			.select({
				planCode: subscription.planCode,
				status: subscription.status,
				cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
				count: count(),
			})
			.from(subscription)
			.where(subscriptionAccessWhere(now, graceMs))
			.groupBy(
				subscription.planCode,
				subscription.status,
				subscription.cancelAtPeriodEnd,
			),
		active
			.select({ value: count() })
			.from(billingEvent)
			.where(eq(billingEvent.status, BILLING_EVENT_STATUS.FAILED)),
	]);

	return {
		users: users?.value ?? 0,
		byStatus: A.map(
			byStatus,
			(row): TSubscriptionCount => ({ key: row.key, count: row.count }),
		),
		withAccess,
		billingEventsFailed: failed?.value ?? 0,
	};
};
