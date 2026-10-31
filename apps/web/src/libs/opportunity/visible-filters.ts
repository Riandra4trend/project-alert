import type { TOpportunityFacets } from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import {
	LISTING_FILTER,
	LISTING_FILTERS,
	type TListingFilter,
	type TListingKind,
} from "#/libs/opportunity/listing-search.ts";

type TFacetList = Exclude<keyof TOpportunityFacets, "total">;

const FACET_OF: Readonly<Partial<Record<TListingFilter, TFacetList>>> = {
	[LISTING_FILTER.SKILLS]: "skills",
	[LISTING_FILTER.COUNTRY]: "countries",
	[LISTING_FILTER.REMOTE]: "remoteTypes",
	[LISTING_FILTER.EMPLOYMENT_TYPE]: "employmentTypes",
	[LISTING_FILTER.PRICING_MODEL]: "pricingModels",
	[LISTING_FILTER.CATEGORY]: "categories",
	[LISTING_FILTER.MIN_COMPENSATION]: "currencies",
	[LISTING_FILTER.CURRENCY]: "currencies",
};

export const visibleFilters = (
	kind: TListingKind,
	facets: TOpportunityFacets,
): ReadonlySet<TListingFilter> =>
	new Set(
		A.filter(LISTING_FILTERS[kind], (key): boolean =>
			match(D.get(FACET_OF, key))
				.with(P.nullish, (): boolean => true)
				.otherwise((facet): boolean => !A.isEmpty(facets[facet])),
		),
	);
