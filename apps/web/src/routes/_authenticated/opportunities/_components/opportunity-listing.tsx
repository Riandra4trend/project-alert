import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunityListInput } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import type { TListingKind } from "#/libs/opportunity/listing-search.ts";
import { SearchBox } from "#/routes/_authenticated/_components/search-box.tsx";
import { DelayBanner } from "#/routes/_authenticated/opportunities/_components/delay-banner.tsx";
import { ListingEmpty } from "#/routes/_authenticated/opportunities/_components/listing-empty.tsx";
import { ListingFilters } from "#/routes/_authenticated/opportunities/_components/listing-filters.tsx";
import { ListingPagination } from "#/routes/_authenticated/opportunities/_components/listing-pagination.tsx";
import { ListingSort } from "#/routes/_authenticated/opportunities/_components/listing-sort.tsx";
import { OpportunityCard } from "#/routes/_authenticated/opportunities/_components/opportunity-card.tsx";
import { SaveSearchPopover } from "#/routes/_authenticated/opportunities/_components/save-search-popover.tsx";
import { LISTING_COPY } from "#/routes/_authenticated/opportunities/_constants/listing-copy.ts";
import { useOpportunityListing } from "#/routes/_authenticated/opportunities/_hooks/use-opportunity-listing.ts";

type TOpportunityListingProps = {
	kind: TListingKind;
	search: TOpportunityListInput;
};

export const OpportunityListing: FC<TOpportunityListingProps> = (
	props,
): ReactElement => {
	const listing = useOpportunityListing(props.kind, props.search);
	const copy = LISTING_COPY[props.kind];

	return (
		<div className="flex flex-col gap-5">
			<header className="flex flex-col gap-1">
				<h1 className="text-xl font-semibold">{copy.title}</h1>
				<p className="text-sm text-muted-foreground">{copy.description}</p>
			</header>
			<DelayBanner access={listing.list.access} />
			<div className="flex flex-col gap-3">
				<SearchBox
					control={listing.searchControl}
					label={OPPORTUNITY_UI_MESSAGE.SEARCH_LABEL}
					placeholder={OPPORTUNITY_UI_MESSAGE.SEARCH_PLACEHOLDER}
				/>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<ListingFilters
							kind={props.kind}
							search={props.search}
							facets={listing.facets}
							onApply={listing.onApply}
						/>
						<SaveSearchPopover kind={props.kind} search={props.search} />
					</div>
					<ListingSort value={props.search.sortBy} onChange={listing.onSort} />
				</div>
				<p className="text-sm text-muted-foreground" aria-live="polite">
					{listing.resultsLabel}
				</p>
			</div>
			{A.isEmpty(listing.list.items) ? (
				<ListingEmpty
					filtered={listing.filtered}
					delayed={listing.list.access.hiddenCount > 0}
					onClear={listing.onClear}
				/>
			) : (
				<section aria-label={OPPORTUNITY_UI_MESSAGE.LIST_LABEL}>
					<Stagger className="flex flex-col gap-3">
						{A.map(listing.list.items, (item) => (
							<StaggerItem key={item.id}>
								<OpportunityCard opportunity={item} />
							</StaggerItem>
						))}
					</Stagger>
				</section>
			)}
			{listing.pageCount > 1 && (
				<ListingPagination
					page={listing.list.page}
					pageCount={listing.pageCount}
					onPage={listing.onPage}
				/>
			)}
		</div>
	);
};
