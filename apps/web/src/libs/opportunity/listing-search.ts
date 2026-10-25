import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	type TOpportunityFilters,
	type TOpportunityListInput,
	type TOpportunityType,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";

export const LISTING_KIND = {
	ALL: "all",
	JOB: "job",
	PROJECT: "project",
} as const;
export type TListingKind = (typeof LISTING_KIND)[keyof typeof LISTING_KIND];

export const LISTING_PATH = {
	all: "/opportunities",
	job: "/jobs",
	project: "/projects",
} as const satisfies Record<TListingKind, string>;

export const LISTING_FILTER = {
	TYPE: "type",
	SKILLS: "skills",
	COUNTRY: "country",
	REGION: "region",
	REMOTE: "remote",
	EMPLOYMENT_TYPE: "employmentType",
	SENIORITY: "seniority",
	MIN_COMPENSATION: "minCompensation",
	CURRENCY: "currency",
	ORGANIZATION: "organization",
	PRICING_MODEL: "pricingModel",
	CATEGORY: "category",
	POSTED_WITHIN: "postedWithinDays",
	DEADLINE_WITHIN: "deadlineWithinDays",
} as const satisfies Record<string, keyof TOpportunityFilters>;
export type TListingFilter =
	(typeof LISTING_FILTER)[keyof typeof LISTING_FILTER];

export type TListingFilterValues = Pick<TOpportunityFilters, TListingFilter>;

export const LISTING_FILTERS: Readonly<
	Record<TListingKind, readonly TListingFilter[]>
> = {
	all: [
		LISTING_FILTER.TYPE,
		LISTING_FILTER.SKILLS,
		LISTING_FILTER.COUNTRY,
		LISTING_FILTER.REGION,
		LISTING_FILTER.REMOTE,
		LISTING_FILTER.POSTED_WITHIN,
	],
	job: [
		LISTING_FILTER.EMPLOYMENT_TYPE,
		LISTING_FILTER.MIN_COMPENSATION,
		LISTING_FILTER.CURRENCY,
		LISTING_FILTER.SENIORITY,
		LISTING_FILTER.REMOTE,
		LISTING_FILTER.COUNTRY,
		LISTING_FILTER.REGION,
		LISTING_FILTER.SKILLS,
		LISTING_FILTER.ORGANIZATION,
		LISTING_FILTER.POSTED_WITHIN,
	],
	project: [
		LISTING_FILTER.PRICING_MODEL,
		LISTING_FILTER.MIN_COMPENSATION,
		LISTING_FILTER.CURRENCY,
		LISTING_FILTER.CATEGORY,
		LISTING_FILTER.SKILLS,
		LISTING_FILTER.COUNTRY,
		LISTING_FILTER.DEADLINE_WITHIN,
		LISTING_FILTER.POSTED_WITHIN,
	],
};

export const LISTING_TYPE: Readonly<
	Record<TListingKind, TOpportunityType | undefined>
> = {
	all: undefined,
	job: OPPORTUNITY_TYPE.JOB,
	project: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
};

export const EMPTY_LISTING_FILTERS: Required<{
	[TKey in TListingFilter]: undefined;
}> = {
	type: undefined,
	skills: undefined,
	country: undefined,
	region: undefined,
	remote: undefined,
	employmentType: undefined,
	seniority: undefined,
	minCompensation: undefined,
	currency: undefined,
	organization: undefined,
	pricingModel: undefined,
	category: undefined,
	postedWithinDays: undefined,
	deadlineWithinDays: undefined,
};

const isActive = (value: unknown): boolean =>
	match(value)
		.with(P.nullish, (): boolean => false)
		.with(P.array(), (list): boolean => !A.isEmpty(list))
		.with("", (): boolean => false)
		.otherwise((): boolean => true);

export const listingFilterValues = (
	kind: TListingKind,
	filters: TOpportunityFilters,
): TListingFilterValues => D.selectKeys(filters, LISTING_FILTERS[kind]);

export const activeFilterCount = (filters: TListingFilterValues): number =>
	A.length(
		A.filter(
			A.map(D.keys(EMPTY_LISTING_FILTERS), (key): unknown => filters[key]),
			isActive,
		),
	);

export const toListingFilters = (
	kind: TListingKind,
	filters: TOpportunityFilters,
): TOpportunityFilters => {
	const values = listingFilterValues(kind, filters);
	return {
		...values,
		search: filters.search,
		type: LISTING_TYPE[kind] ?? values.type,
		compensationPeriod:
			kind === LISTING_KIND.JOB && values.minCompensation !== undefined
				? COMPENSATION_PERIOD.YEAR
				: undefined,
	};
};

export const toListingInput = (
	kind: TListingKind,
	search: TOpportunityListInput,
): TOpportunityListInput => ({
	...toListingFilters(kind, search),
	page: search.page,
	pageSize: search.pageSize,
	sortBy: search.sortBy,
	sortDir: search.sortDir,
});

export const clearedListingSearch = (
	search: TOpportunityListInput,
): TOpportunityListInput => ({ ...search, ...EMPTY_LISTING_FILTERS, page: 1 });

export type TListingTarget = {
	kind: TListingKind;
	search: TOpportunityFilters;
};

const kindOfType = (type: TOpportunityType | undefined): TListingKind =>
	match(type)
		.with(OPPORTUNITY_TYPE.JOB, (): TListingKind => LISTING_KIND.JOB)
		.with(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			(): TListingKind => LISTING_KIND.PROJECT,
		)
		.otherwise((): TListingKind => LISTING_KIND.ALL);

export const savedSearchTarget = (
	filters: TOpportunityFilters,
): TListingTarget => {
	const kind = kindOfType(filters.type);
	return {
		kind,
		search: {
			...listingFilterValues(kind, filters),
			search: filters.search,
			type: kind === LISTING_KIND.ALL ? filters.type : undefined,
		},
	};
};
