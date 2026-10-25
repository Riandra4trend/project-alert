import { SUBSCRIPTION_STATUS } from "@app/schemas";
import { and, eq, gt, inArray, or, type SQL } from "drizzle-orm";
import { subscription } from "#/platform/db/tables/subscription.ts";

export const subscriptionAccessWhere = (now: Date, graceMs: number): SQL =>
	or(
		and(
			eq(subscription.status, SUBSCRIPTION_STATUS.TRIALING),
			gt(subscription.trialEndsAt, now),
		),
		and(
			inArray(subscription.status, [
				SUBSCRIPTION_STATUS.ACTIVE,
				SUBSCRIPTION_STATUS.CANCELED,
			]),
			gt(subscription.currentPeriodEnd, now),
		),
		and(
			eq(subscription.status, SUBSCRIPTION_STATUS.PAST_DUE),
			gt(subscription.currentPeriodEnd, new Date(now.getTime() - graceMs)),
		),
	) as SQL;
