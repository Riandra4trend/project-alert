import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import {
	type QueryClient,
	type UseMutationResult,
	type UseSuspenseQueryOptions,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { match } from "ts-pattern";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";
import {
	SAVED_PAGE_SIZE,
	SAVED_TAB,
	type TSavedPageSearch,
} from "#/routes/_authenticated/saved/_constants/saved.ts";

type TOut = TClientOutputs["opportunity"];
type TErr = TClientErrors["opportunity"];
type TIn = TClientInputs["opportunity"];

const savedRouteApi = getRouteApi("/_authenticated/saved/");

export const savedListOptions = (
	page: number,
): UseSuspenseQueryOptions<TOut["saved"]["list"], TErr["saved"]["list"]> =>
	suspenseQueryOptionsFor(orpc.opportunity.saved.list, {
		page,
		pageSize: SAVED_PAGE_SIZE,
	});

export const savedSearchesOptions = (): UseSuspenseQueryOptions<
	TOut["searches"]["list"],
	TErr["searches"]["list"]
> => suspenseQueryOptionsFor(orpc.opportunity.searches.list, undefined);

export const savedLoader = async (
	queryClient: QueryClient,
	search: TSavedPageSearch,
): Promise<void> => {
	await match(search.tab)
		.with(SAVED_TAB.OPPORTUNITIES, () =>
			queryClient.ensureQueryData(savedListOptions(search.page)),
		)
		.with(SAVED_TAB.SEARCHES, () =>
			queryClient.ensureQueryData(savedSearchesOptions()),
		)
		.exhaustive();
};

export type TSavedOpportunities = {
	list: TOut["saved"]["list"];
	pageCount: number;
	onPage: (page: number) => void;
};

export const useSavedOpportunities = (): TSavedOpportunities => {
	const search = savedRouteApi.useSearch();
	const navigate = savedRouteApi.useNavigate();
	const list = useSuspenseQuery(savedListOptions(search.page)).data;

	return {
		list,
		pageCount: Math.max(1, Math.ceil(list.total / list.pageSize)),
		onPage: (page: number): void =>
			void navigate({ search: (prev) => ({ ...prev, page }) }),
	};
};

export const useSavedSearches = (): TOut["searches"]["list"] =>
	useSuspenseQuery(savedSearchesOptions()).data;

export type TSavedTabs = {
	tab: TSavedPageSearch["tab"];
	onTab: (tab: TSavedPageSearch["tab"]) => void;
};

export const useSavedTabs = (): TSavedTabs => {
	const search = savedRouteApi.useSearch();
	const navigate = savedRouteApi.useNavigate();

	return {
		tab: search.tab,
		onTab: (tab): void => void navigate({ search: { tab, page: 1 } }),
	};
};

export const useSavedSearchDelete = (): UseMutationResult<
	TOut["searches"]["remove"],
	TErr["searches"]["remove"],
	TIn["searches"]["remove"]
> =>
	useProcedureMutation(orpc.opportunity.searches.remove, {
		message: OPPORTUNITY_UI_MESSAGE.SAVED_PAGE.SEARCH_DELETED,
		invalidates: [orpc.opportunity.searches.key()],
	});
