import {
	ELIGIBILITY_SCOPE,
	REGION,
	REGION_COUNTRIES,
	type TRegion,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { arrayContains, arrayOverlaps, eq, or, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

const countriesOf = (region: TRegion): string[] => [
	...REGION_COUNTRIES[region],
];

export const regionsContaining = (country: string): readonly TRegion[] =>
	A.filter(D.keys(REGION_COUNTRIES), (region): boolean =>
		A.includes(countriesOf(region), country),
	);

const overlapWhere = (
	column: AnyPgColumn,
	values: string[],
): SQL | undefined =>
	A.isEmpty(values) ? undefined : arrayOverlaps(column, values);

const worldwideWhere = (): SQL | undefined =>
	or(
		eq(opportunity.eligibilityScope, ELIGIBILITY_SCOPE.WORLDWIDE),
		arrayContains(opportunity.eligibleRegions, [REGION.WORLDWIDE]),
	);

export const countryWhere = (country: string): SQL | undefined =>
	or(
		arrayContains(opportunity.eligibleCountries, [country]),
		arrayContains(opportunity.countries, [country]),
		worldwideWhere(),
		overlapWhere(opportunity.eligibleRegions, [...regionsContaining(country)]),
	);

export const regionWhere = (region: TRegion): SQL | undefined =>
	or(
		arrayContains(opportunity.eligibleRegions, [region]),
		worldwideWhere(),
		overlapWhere(opportunity.eligibleCountries, countriesOf(region)),
		overlapWhere(opportunity.countries, countriesOf(region)),
	);
