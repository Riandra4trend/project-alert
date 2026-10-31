import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import {
	opportunitySortSchema,
	type TOpportunityFacetsInput,
	type TOpportunityListInput,
} from "@app/schemas";
import type {
	QueryClient,
	UseSuspenseQueryOptions,
} from "@tanstack/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { match } from "ts-pattern";
import type { TSearchControl } from "#/libs/forms/use-search-form.ts";
import {
	activeFilterCount,
	clearedListingSearch,
	LISTING_PATH,
	LISTING_TYPE,
	listingFilterValues,
	type TListingKind,
	toListingInput,
} from "#/libs/opportunity/listing-search.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type { TClientErrors, TClientOutputs } from "#/libs/orpc/types.ts";

type TOpportunityOut = TClientOutputs["opportunity"];
type TOpportunityErr = TClientErrors["opportunity"];

export type TOpportunityList = TOpportunityOut["list"];
export type TOpportunityFacets = TOpportunityOut["facets"];

export const opportunityListOptions = (
	input: TOpportunityListInput,
): UseSuspenseQueryOptions<TOpportunityList, TOpportunityErr["list"]> =>
	suspenseQueryOptionsFor(orpc.opportunity.list, input);

export const opportunityFacetsOptions = (
	input: TOpportunityFacetsInput,
): UseSuspenseQueryOptions<TOpportunityFacets, TOpportunityErr["facets"]> =>
	suspenseQueryOptionsFor(orpc.opportunity.facets, input);

export const listingLoader = async (
	queryClient: QueryClient,
	kind: TListingKind,
	search: TOpportunityListInput,
): Promise<void> => {
	await Promise.all([
		queryClient.ensureQueryData(
			opportunityListOptions(toListingInput(kind, search)),
		),
		queryClient.ensureQueryData(
			opportunityFacetsOptions({ type: LISTING_TYPE[kind] }),
		),
	]);
};

export type TOpportunityListing = {
	list: TOpportunityList;
	facets: TOpportunityFacets;
	filterCount: number;
	pageCount: number;
	filtered: boolean;
	resultsLabel: string;
	searchControl: TSearchControl;
	onApply: (next: TOpportunityListInput) => void;
	onSort: (value: string) => void;
	onPage: (page: number) => void;
	onClear: () => void;
};

export const useOpportunityListing = (
	kind: TListingKind,
	search: TOpportunityListInput,
): TOpportunityListing => {
	const list = useSuspenseQuery(
		opportunityListOptions(toListingInput(kind, search)),
	).data;
	const facets = useSuspenseQuery(
		opportunityFacetsOptions({ type: LISTING_TYPE[kind] }),
	).data;
	const navigate = useNavigate();

	const onApply = (next: TOpportunityListInput): void =>
		void navigate({ to: LISTING_PATH[kind], search: next });
	const filterCount = activeFilterCount(listingFilterValues(kind, search));

	return {
		list,
		facets,
		filterCount,
		pageCount: Math.max(1, Math.ceil(list.total / list.pageSize)),
		filtered: filterCount > 0 || (search.search ?? "") !== "",
		resultsLabel: `${String(list.total)} ${
			list.total === 1
				? OPPORTUNITY_UI_MESSAGE.RESULT
				: OPPORTUNITY_UI_MESSAGE.RESULTS
		}`,
		searchControl: {
			value: search.search ?? "",
			onChange: (text: string): void =>
				onApply({
					...search,
					search: match(text)
						.with("", (): undefined => undefined)
						.otherwise((value): string => value),
					page: 1,
				}),
		},
		onApply,
		onSort: (value: string): void =>
			match(opportunitySortSchema.safeParse(value))
				.with({ success: true }, (parsed): void =>
					onApply({ ...search, sortBy: parsed.data, page: 1 }),
				)
				.otherwise((): undefined => undefined),
		onPage: (page: number): void => onApply({ ...search, page }),
		onClear: (): void => onApply(clearedListingSearch(search)),
	};
};
