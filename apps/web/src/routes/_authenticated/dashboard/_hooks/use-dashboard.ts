import { DASHBOARD_MESSAGE } from "@app/messages";
import type { TOpportunityType } from "@app/schemas";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { match } from "ts-pattern";
import { useSession } from "#/libs/auth/use-session.ts";
import { orpc } from "#/libs/orpc/client.ts";
import type { TClientErrors, TClientOutputs } from "#/libs/orpc/types.ts";

type TOut = TClientOutputs;
type TErr = TClientErrors;

const RECENT_MATCHES_PAGE_SIZE = 5;
const COUNT_ONLY = { page: 1, pageSize: 1 } as const;

export type TProfileQuery = UseQueryResult<
	TOut["profile"]["get"],
	TErr["profile"]["get"]
>;
export type TMatchListQuery = UseQueryResult<
	TOut["match"]["list"],
	TErr["match"]["list"]
>;
export type TMatchSummaryQuery = UseQueryResult<
	TOut["match"]["summary"],
	TErr["match"]["summary"]
>;
export type TSavedListQuery = UseQueryResult<
	TOut["opportunity"]["saved"]["list"],
	TErr["opportunity"]["saved"]["list"]
>;
export type TSavedSearchesQuery = UseQueryResult<
	TOut["opportunity"]["searches"]["list"],
	TErr["opportunity"]["searches"]["list"]
>;
export type TPreferencesQuery = UseQueryResult<
	TOut["notification"]["preferences"],
	TErr["notification"]["preferences"]
>;

export const useDashboardGreeting = (): string => {
	const name = useSession()?.user.name.trim() ?? "";
	return match(name)
		.with("", (): string => DASHBOARD_MESSAGE.GREETING)
		.otherwise(
			(present): string =>
				`${DASHBOARD_MESSAGE.GREETING}${DASHBOARD_MESSAGE.GREETING_SEPARATOR}${present}`,
		);
};

export const useCareerProfile = (): TProfileQuery =>
	useQuery(orpc.profile.get.queryOptions());

export const useRecentMatches = (type: TOpportunityType): TMatchListQuery =>
	useQuery(
		orpc.match.list.queryOptions({
			input: { type, page: 1, pageSize: RECENT_MATCHES_PAGE_SIZE },
		}),
	);

export const useMatchSummary = (): TMatchSummaryQuery =>
	useQuery(orpc.match.summary.queryOptions());

export const useSavedOpportunityCount = (): TSavedListQuery =>
	useQuery(orpc.opportunity.saved.list.queryOptions({ input: COUNT_ONLY }));

export const useSavedSearches = (): TSavedSearchesQuery =>
	useQuery(orpc.opportunity.searches.list.queryOptions());

export const useNotificationPreferences = (): TPreferencesQuery =>
	useQuery(orpc.notification.preferences.queryOptions());
