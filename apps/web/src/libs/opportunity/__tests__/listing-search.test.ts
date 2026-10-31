import {
	COMPENSATION_PERIOD,
	CURRENCY,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_SORT,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
	SORT_DIRECTION,
	type TOpportunityListInput,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	activeFilterCount,
	clearedListingSearch,
	LISTING_KIND,
	listingFilterValues,
	savedSearchTarget,
	toListingFilters,
	toListingInput,
} from "#/libs/opportunity/listing-search.ts";

const SEARCH: TOpportunityListInput = {
	page: 2,
	pageSize: 20,
	sortBy: OPPORTUNITY_SORT.NEWEST,
	sortDir: SORT_DIRECTION.DESC,
	search: "react",
	type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
	skills: ["react"],
	remote: REMOTE_TYPE.REMOTE,
	employmentType: EMPLOYMENT_TYPE.FULL_TIME,
	pricingModel: PRICING_MODEL.HOURLY,
	minCompensation: 60_000,
	currency: CURRENCY.USD,
	postedWithinDays: 7,
	deadlineWithinDays: 3,
};

describe("listing search mapping", () => {
	it("keeps only the filters that belong to the page", (): void => {
		expect(listingFilterValues(LISTING_KIND.ALL, SEARCH)).toEqual({
			type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			skills: ["react"],
			remote: REMOTE_TYPE.REMOTE,
			postedWithinDays: 7,
		});
	});

	it("forces the job type and the annual period on the jobs page", (): void => {
		const input = toListingInput(LISTING_KIND.JOB, SEARCH);
		expect(input.type).toBe(OPPORTUNITY_TYPE.JOB);
		expect(input.compensationPeriod).toBe(COMPENSATION_PERIOD.YEAR);
		expect(input.employmentType).toBe(EMPLOYMENT_TYPE.FULL_TIME);
		expect(input.pricingModel).toBe(undefined);
		expect(input.page).toBe(2);
		expect(input.search).toBe("react");
	});

	it("forces the project type without a period on the projects page", (): void => {
		const filters = toListingFilters(LISTING_KIND.PROJECT, SEARCH);
		expect(filters.type).toBe(OPPORTUNITY_TYPE.FREELANCE_PROJECT);
		expect(filters.compensationPeriod).toBe(undefined);
		expect(filters.deadlineWithinDays).toBe(3);
		expect(filters.employmentType).toBe(undefined);
	});

	it("leaves the type choice to the user on the all page", (): void => {
		expect(toListingFilters(LISTING_KIND.ALL, SEARCH).type).toBe(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		);
		expect(
			toListingFilters(LISTING_KIND.JOB, { search: "go" }).compensationPeriod,
		).toBe(undefined);
	});

	it("counts active filters and ignores empty values", (): void => {
		expect(
			activeFilterCount(listingFilterValues(LISTING_KIND.PROJECT, SEARCH)),
		).toBe(6);
		expect(
			activeFilterCount({ skills: [], organization: "", country: undefined }),
		).toBe(0);
	});

	it("clears every filter and returns to the first page", (): void => {
		const cleared = clearedListingSearch(SEARCH);
		expect(cleared.page).toBe(1);
		expect(cleared.search).toBe("react");
		expect(cleared.skills).toBe(undefined);
		expect(activeFilterCount(cleared)).toBe(0);
	});

	it("sends a saved search to the listing of its type", (): void => {
		expect(
			savedSearchTarget({
				type: OPPORTUNITY_TYPE.JOB,
				employmentType: EMPLOYMENT_TYPE.CONTRACT,
				compensationPeriod: COMPENSATION_PERIOD.YEAR,
				search: "go",
			}),
		).toEqual({
			kind: LISTING_KIND.JOB,
			search: {
				employmentType: EMPLOYMENT_TYPE.CONTRACT,
				search: "go",
				type: undefined,
			},
		});
		expect(
			savedSearchTarget({ type: OPPORTUNITY_TYPE.FREELANCE_PROJECT }).kind,
		).toBe(LISTING_KIND.PROJECT);
		expect(savedSearchTarget({ remote: REMOTE_TYPE.REMOTE })).toEqual({
			kind: LISTING_KIND.ALL,
			search: {
				remote: REMOTE_TYPE.REMOTE,
				search: undefined,
				type: undefined,
			},
		});
	});
});
