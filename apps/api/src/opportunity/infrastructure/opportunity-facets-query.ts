import { A } from "@mobily/ts-belt";
import { and, count, desc, eq, isNotNull, type SQL, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import type {
	TFacetBucket,
	TFacetRows,
} from "#/opportunity/domain/opportunity.ts";
import type { TDb } from "#/platform/db/client.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";

export const FACET_TOP = 30;

type TFacetCountRow = { key: string | null; count: number };

const bucketsOf = (rows: readonly TFacetCountRow[]): readonly TFacetBucket[] =>
	A.filterMap(rows, (row): TFacetBucket | undefined =>
		row.key === null
			? undefined
			: { key: row.key, label: null, count: row.count },
	);

const columnFacet = async (
	db: TDb,
	column: AnyPgColumn,
	where: SQL | undefined,
): Promise<readonly TFacetBucket[]> =>
	bucketsOf(
		await db
			.select({ key: sql<string | null>`${column}`, count: count() })
			.from(opportunity)
			.leftJoin(
				opportunityJob,
				eq(opportunityJob.opportunityId, opportunity.id),
			)
			.leftJoin(
				opportunityProject,
				eq(opportunityProject.opportunityId, opportunity.id),
			)
			.where(and(where, isNotNull(column)))
			.groupBy(column)
			.orderBy(desc(count()))
			.limit(FACET_TOP),
	);

const arrayFacet = async (
	db: TDb,
	values: SQL,
	where: SQL | undefined,
): Promise<readonly TFacetBucket[]> => {
	const result = await db.execute<TFacetCountRow>(
		sql`select facet.value as key, count(distinct ${opportunity.id})::int as count from ${opportunity} cross join lateral unnest(${values}) as facet(value) where ${where ?? sql`true`} group by facet.value order by count desc, facet.value limit ${FACET_TOP}`,
	);
	return bucketsOf(result.rows);
};

const sourceFacet = async (
	db: TDb,
	where: SQL | undefined,
): Promise<readonly TFacetBucket[]> => {
	const rows = await db
		.select({ key: opportunity.sourceId, label: source.name, count: count() })
		.from(opportunity)
		.innerJoin(source, eq(source.id, opportunity.sourceId))
		.where(where)
		.groupBy(opportunity.sourceId, source.name)
		.orderBy(desc(count()));
	return rows;
};

export const facetsQuery = async (
	db: TDb,
	where: SQL | undefined,
): Promise<TFacetRows> => {
	const [
		sources,
		categories,
		countries,
		skills,
		employmentTypes,
		pricingModels,
		currencies,
		remoteTypes,
		[totalRow],
	] = await Promise.all([
		sourceFacet(db, where),
		columnFacet(db, opportunity.category, where),
		arrayFacet(
			db,
			sql`${opportunity.countries} || ${opportunity.eligibleCountries}`,
			where,
		),
		arrayFacet(db, sql`${opportunity.skills}`, where),
		columnFacet(db, opportunityJob.employmentType, where),
		columnFacet(db, opportunityProject.pricingModel, where),
		columnFacet(db, opportunity.compensationCurrency, where),
		columnFacet(db, opportunity.remoteType, where),
		db.select({ value: count() }).from(opportunity).where(where),
	]);
	return {
		sources,
		categories,
		countries,
		skills,
		employmentTypes,
		pricingModels,
		currencies,
		remoteTypes,
		total: totalRow?.value ?? 0,
	};
};
