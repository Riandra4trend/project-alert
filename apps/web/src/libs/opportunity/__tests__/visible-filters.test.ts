import type { TOpportunityFacets } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	LISTING_FILTER,
	LISTING_KIND,
} from "#/libs/opportunity/listing-search.ts";
import { visibleFilters } from "#/libs/opportunity/visible-filters.ts";

const EMPTY: TOpportunityFacets = {
	sources: [],
	categories: [],
	countries: [],
	skills: [],
	employmentTypes: [],
	pricingModels: [],
	currencies: [],
	remoteTypes: [],
	total: 0,
};

describe("visibleFilters", () => {
	it("hides facet backed filters without values", (): void => {
		expect([...visibleFilters(LISTING_KIND.JOB, EMPTY)]).toEqual([
			LISTING_FILTER.SENIORITY,
			LISTING_FILTER.REGION,
			LISTING_FILTER.ORGANIZATION,
			LISTING_FILTER.POSTED_WITHIN,
		]);
	});

	it("shows facet backed filters that have values", (): void => {
		const visible = visibleFilters(LISTING_KIND.PROJECT, {
			...EMPTY,
			currencies: [{ key: "USD", label: "USD", count: 3 }],
		});
		expect(visible.has(LISTING_FILTER.MIN_COMPENSATION)).toBe(true);
		expect(visible.has(LISTING_FILTER.CURRENCY)).toBe(true);
		expect(visible.has(LISTING_FILTER.PRICING_MODEL)).toBe(false);
		expect(visible.has(LISTING_FILTER.SENIORITY)).toBe(false);
	});
});
