import { canAll, PERMISSION, type TPermission } from "@app/permissions";
import type {
	TNotificationStats,
	TOpportunityStats,
	TSubscriptionStats,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	type QueryClient,
	type UseSuspenseQueryOptions,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { orpc } from "#/libs/orpc/client.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type { TClientErrors, TClientOutputs } from "#/libs/orpc/types.ts";
import { sourceListOptions } from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";
import { notificationStatsOptions } from "#/routes/_authenticated/operations/deliveries/_hooks/use-deliveries.ts";
import {
	summarizeSources,
	type TSourceSummary,
} from "#/routes/_authenticated/operations/_utils/source-summary.ts";

type TOut = TClientOutputs;
type TErr = TClientErrors;

export const opportunityStatsOptions = (): UseSuspenseQueryOptions<
	TOut["opportunity"]["admin"]["stats"],
	TErr["opportunity"]["admin"]["stats"]
> => suspenseQueryOptionsFor(orpc.opportunity.admin.stats, undefined);

export const subscriptionStatsOptions = (): UseSuspenseQueryOptions<
	TOut["subscription"]["adminStats"],
	TErr["subscription"]["adminStats"]
> => suspenseQueryOptionsFor(orpc.subscription.adminStats, undefined);

export const TILE_PERMISSION = {
	OPPORTUNITIES: PERMISSION.OPPORTUNITY_REVIEW,
	SOURCES: PERMISSION.SOURCE_READ,
	DELIVERY: PERMISSION.NOTIFICATION_READ,
	SUBSCRIPTIONS: PERMISSION.SUBSCRIPTION_READ,
} as const;

export const prefetchOverview = async (
	queryClient: QueryClient,
	granted: readonly TPermission[],
): Promise<void> => {
	const allowed = (permission: TPermission): boolean =>
		canAll(granted, [permission]);
	await Promise.all(
		A.filter(
			[
				allowed(TILE_PERMISSION.OPPORTUNITIES)
					? queryClient.ensureQueryData(opportunityStatsOptions())
					: undefined,
				allowed(TILE_PERMISSION.SOURCES)
					? queryClient.ensureQueryData(sourceListOptions())
					: undefined,
				allowed(TILE_PERMISSION.DELIVERY)
					? queryClient.ensureQueryData(notificationStatsOptions())
					: undefined,
				allowed(TILE_PERMISSION.SUBSCRIPTIONS)
					? queryClient.ensureQueryData(subscriptionStatsOptions())
					: undefined,
			],
			(pending) => pending !== undefined,
		),
	);
};

export const useOpportunityStats = (): TOpportunityStats =>
	useSuspenseQuery(opportunityStatsOptions()).data;

export const useSubscriptionStats = (): TSubscriptionStats =>
	useSuspenseQuery(subscriptionStatsOptions()).data;

export const useDeliveryStats = (): TNotificationStats =>
	useSuspenseQuery(notificationStatsOptions()).data;

export const useSourceSummary = (): TSourceSummary =>
	summarizeSources(useSuspenseQuery(sourceListOptions()).data.items);
