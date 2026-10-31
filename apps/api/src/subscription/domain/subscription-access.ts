import {
	BILLING_INTERVAL,
	SUBSCRIPTION_STATUS,
	type TBillingInterval,
	type TSubscriptionStatus,
} from "@app/schemas";
import { match } from "ts-pattern";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";

const MS_PER_DAY = 86_400_000;
const GRACE_DAYS = 3;
const MONTHS_PER_YEAR = 12;
const ONE_MONTH = 1;
const NEXT_MONTH = 1;
const LAST_DAY_OF_PREVIOUS_MONTH = 0;

export const SUBSCRIPTION_GRACE_MS = GRACE_DAYS * MS_PER_DAY;

type TSubscriptionAccessView = Pick<
	TSubscriptionState,
	"status" | "trialEndsAt" | "currentPeriodEnd"
>;

const isAfter = (moment: Date | null, nowMs: number, slackMs = 0): boolean =>
	moment !== null && moment.getTime() + slackMs > nowMs;

export const subscriptionHasAccess = (
	subscription: TSubscriptionAccessView,
	nowMs: number,
): boolean =>
	match(subscription.status)
		.with(SUBSCRIPTION_STATUS.TRIALING, (): boolean =>
			isAfter(subscription.trialEndsAt, nowMs),
		)
		.with(
			SUBSCRIPTION_STATUS.ACTIVE,
			SUBSCRIPTION_STATUS.CANCELED,
			(): boolean => isAfter(subscription.currentPeriodEnd, nowMs),
		)
		.with(SUBSCRIPTION_STATUS.PAST_DUE, (): boolean =>
			isAfter(subscription.currentPeriodEnd, nowMs, SUBSCRIPTION_GRACE_MS),
		)
		.with(SUBSCRIPTION_STATUS.EXPIRED, (): boolean => false)
		.exhaustive();

export const subscriptionEffectiveStatus = (
	subscription: TSubscriptionAccessView | null,
	nowMs: number,
): TSubscriptionStatus | null =>
	match(subscription)
		.with(null, (): null => null)
		.otherwise(
			(found): TSubscriptionStatus =>
				subscriptionHasAccess(found, nowMs)
					? found.status
					: SUBSCRIPTION_STATUS.EXPIRED,
		);

const monthsAdded = (base: Date, months: number): Date => {
	const targetMonth = base.getUTCMonth() + months;
	const lastDay = new Date(
		Date.UTC(
			base.getUTCFullYear(),
			targetMonth + NEXT_MONTH,
			LAST_DAY_OF_PREVIOUS_MONTH,
		),
	).getUTCDate();

	return new Date(
		Date.UTC(
			base.getUTCFullYear(),
			targetMonth,
			Math.min(base.getUTCDate(), lastDay),
			base.getUTCHours(),
			base.getUTCMinutes(),
			base.getUTCSeconds(),
			base.getUTCMilliseconds(),
		),
	);
};

export const periodEndOf = (
	base: Date,
	interval: TBillingInterval,
): Date | null =>
	match(interval)
		.with(BILLING_INTERVAL.NONE, (): null => null)
		.with(BILLING_INTERVAL.MONTH, (): Date => monthsAdded(base, ONE_MONTH))
		.with(BILLING_INTERVAL.YEAR, (): Date => monthsAdded(base, MONTHS_PER_YEAR))
		.exhaustive();

export const daysAdded = (nowMs: number, days: number): Date =>
	new Date(nowMs + days * MS_PER_DAY);

export const monthlyCentsOf = (
	priceCents: number,
	interval: TBillingInterval,
): number =>
	match(interval)
		.with(BILLING_INTERVAL.NONE, (): number => 0)
		.with(BILLING_INTERVAL.MONTH, (): number => priceCents)
		.with(BILLING_INTERVAL.YEAR, (): number =>
			Math.round(priceCents / MONTHS_PER_YEAR),
		)
		.exhaustive();
