import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import type {
	TOpportunityAdminList,
	TOpportunityAdminListInput,
	TOpportunityAdminSort,
} from "@app/schemas";
import { D } from "@mobily/ts-belt";
import {
	type UseMutationResult,
	type UseSuspenseQueryOptions,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import type { TSearchControl } from "#/libs/forms/use-search-form.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";

type TAdminIn = TClientInputs["opportunity"]["admin"];
type TAdminOut = TClientOutputs["opportunity"]["admin"];
type TAdminErr = TClientErrors["opportunity"]["admin"];

export const reviewRouteApi = getRouteApi("/_authenticated/operations/review/");

export const reviewListOptions = (
	input: TOpportunityAdminListInput,
): UseSuspenseQueryOptions<TAdminOut["list"], TAdminErr["list"]> =>
	suspenseQueryOptionsFor(orpc.opportunity.admin.list, input);

export const useReviewList = (): TOpportunityAdminList =>
	useSuspenseQuery(reviewListOptions(reviewRouteApi.useSearch())).data;

export const useReviewListChange = (): TListChange<TOpportunityAdminSort> => {
	const navigate = reviewRouteApi.useNavigate();
	return (patch): void => {
		void navigate({ search: (prev) => D.merge(prev, patch) });
	};
};

export const useReviewSearch = (): TSearchControl => {
	const navigate = reviewRouteApi.useNavigate();
	const { search } = reviewRouteApi.useSearch();

	return {
		value: search ?? "",
		onChange: (next: string): void => {
			void navigate({
				search: (prev) => ({
					...prev,
					search: next === "" ? undefined : next,
					page: 1,
				}),
			});
		},
	};
};

export const useOpportunityModerate = (): UseMutationResult<
	TAdminOut["moderate"],
	TAdminErr["moderate"],
	TAdminIn["moderate"]
> =>
	useProcedureMutation(orpc.opportunity.admin.moderate, {
		message: OPERATIONS_UI_MESSAGE.MODERATED,
		invalidates: [orpc.opportunity.key()],
	});
