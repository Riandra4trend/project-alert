import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type {
	TNotificationStats,
	TOpportunityStats,
	TSubscriptionStats,
} from "@app/schemas";
import {
	formatMoney,
	formatRate,
} from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import type { TSourceSummary } from "#/routes/_authenticated/operations/_utils/source-summary.ts";
import {
	TONE,
	type TTone,
} from "#/routes/_authenticated/operations/_utils/tone.ts";

export type TStat = {
	label: string;
	value: string;
	tone?: TTone;
};

const count = (value: number): string => value.toLocaleString("en-US");

const alertTone = (value: number, tone: TTone): TTone | undefined =>
	value > 0 ? tone : undefined;

export const opportunityStatList = (
	stats: TOpportunityStats,
): readonly TStat[] => [
	{ label: M.STAT_TOTAL, value: count(stats.total) },
	{ label: M.STAT_ACTIVE, value: count(stats.active) },
	{ label: M.STAT_NEW_24H, value: count(stats.newLast24h) },
	{ label: M.STAT_DUPLICATES, value: count(stats.duplicates) },
	{
		label: M.STAT_SUSPECT,
		value: count(stats.suspect),
		tone: alertTone(stats.suspect, TONE.WARNING),
	},
	{ label: M.STAT_PENDING_MATCH, value: count(stats.pendingMatch) },
];

export const sourceStatList = (summary: TSourceSummary): readonly TStat[] => [
	{
		label: M.SOURCE_HEALTH_HEALTHY,
		value: count(summary.healthy),
		tone: TONE.POSITIVE,
	},
	{
		label: M.SOURCE_HEALTH_DEGRADED,
		value: count(summary.degraded),
		tone: alertTone(summary.degraded, TONE.WARNING),
	},
	{
		label: M.SOURCE_HEALTH_FAILING,
		value: count(summary.failing),
		tone: alertTone(summary.failing, TONE.NEGATIVE),
	},
	{ label: M.SOURCE_STATUS_PAUSED, value: count(summary.paused) },
];

export const deliveryStatList = (
	stats: TNotificationStats,
): readonly TStat[] => [
	{ label: M.STAT_DELIVERIES_24H, value: count(stats.deliveries24h) },
	{
		label: M.STAT_FAILURES_24H,
		value: count(stats.failures24h),
		tone: alertTone(stats.failures24h, TONE.NEGATIVE),
	},
	{ label: M.STAT_SUCCESS_RATE, value: formatRate(stats.successRate24h) },
	{ label: M.STAT_PENDING_DIGEST, value: count(stats.pendingDigest) },
	{ label: M.STAT_QUEUED, value: count(stats.queued) },
];

export const subscriptionStatList = (
	stats: TSubscriptionStats,
): readonly TStat[] => [
	{ label: M.STAT_PAID, value: count(stats.activePaid) },
	{ label: M.STAT_TRIALING, value: count(stats.trialing) },
	{
		label: M.STAT_MRR,
		value: formatMoney(stats.monthlyRecurringCents, stats.currency),
	},
];
