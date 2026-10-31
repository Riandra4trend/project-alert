import type { TOpportunityListInput } from "@app/schemas";
import {
	EMPTY_LISTING_DRAFT,
	fromListingDraft,
	type TListingDraft,
	toListingDraft,
} from "#/libs/opportunity/listing-draft.ts";
import {
	activeFilterCount,
	EMPTY_LISTING_FILTERS,
	listingFilterValues,
	type TListingKind,
} from "#/libs/opportunity/listing-search.ts";
import {
	type TFilterPanel,
	useFilterPanel,
} from "#/routes/_authenticated/_hooks/use-filter-panel.ts";

export const useListingFilters = (
	kind: TListingKind,
	search: TOpportunityListInput,
	onApply: (next: TOpportunityListInput) => void,
): TFilterPanel<TListingDraft> =>
	useFilterPanel({
		applied: toListingDraft(listingFilterValues(kind, search)),
		empty: EMPTY_LISTING_DRAFT,
		normalize: (draft): TListingDraft =>
			toListingDraft(fromListingDraft(draft)),
		count: (draft): number => activeFilterCount(fromListingDraft(draft)),
		commit: (draft): void =>
			onApply({
				...search,
				...EMPTY_LISTING_FILTERS,
				...fromListingDraft(draft),
				page: 1,
			}),
	});
