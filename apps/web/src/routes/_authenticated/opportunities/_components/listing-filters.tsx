import type { TOpportunityFacets, TOpportunityListInput } from "@app/schemas";
import type { FC, ReactElement } from "react";
import type { TListingKind } from "#/libs/opportunity/listing-search.ts";
import { FilterPanel } from "#/routes/_authenticated/_components/filter-panel.tsx";
import { ListingFilterFields } from "#/routes/_authenticated/opportunities/_components/listing-filter-fields.tsx";
import { useListingFilters } from "#/routes/_authenticated/opportunities/_hooks/use-listing-filters.ts";

type TListingFiltersProps = {
	kind: TListingKind;
	search: TOpportunityListInput;
	facets: TOpportunityFacets;
	onApply: (next: TOpportunityListInput) => void;
};

export const ListingFilters: FC<TListingFiltersProps> = (
	props,
): ReactElement => {
	const filters = useListingFilters(props.kind, props.search, props.onApply);

	return (
		<FilterPanel
			activeCount={filters.activeCount}
			open={filters.open}
			onOpenChange={filters.onOpenChange}
			onApply={filters.onApply}
			onReset={filters.onReset}
			onClear={filters.onClear}
		>
			<ListingFilterFields
				kind={props.kind}
				facets={props.facets}
				draft={filters.draft}
				onChange={filters.onDraftChange}
			/>
		</FilterPanel>
	);
};
