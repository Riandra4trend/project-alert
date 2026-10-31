import {
	OPPORTUNITY_SORT,
	SORT_DIRECTION,
	type TOpportunityListInput,
	type TSortDirection,
} from "@app/schemas";
import { asc, desc, type SQL, sql } from "drizzle-orm";
import { match } from "ts-pattern";
import { compensationAmount } from "#/opportunity/infrastructure/opportunity-compensation-where.ts";
import {
	postedAt,
	tsQueryOf,
} from "#/opportunity/infrastructure/opportunity-list-where.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

const directed = (expression: SQL, direction: TSortDirection): SQL =>
	match(direction)
		.with(SORT_DIRECTION.ASC, (): SQL => asc(expression))
		.with(SORT_DIRECTION.DESC, (): SQL => desc(expression))
		.exhaustive();

const newestOrder = (direction: TSortDirection): SQL[] => [
	directed(postedAt, direction),
	desc(opportunity.id),
];

export const relevanceRank = (search: string): SQL =>
	sql`ts_rank(${opportunity.searchVector}, ${tsQueryOf(search)})`;

export const opportunityOrderOf = (input: TOpportunityListInput): SQL[] =>
	match(input.sortBy)
		.with(OPPORTUNITY_SORT.NEWEST, (): SQL[] => newestOrder(input.sortDir))
		.with(OPPORTUNITY_SORT.RELEVANCE, (): SQL[] =>
			match(input.search)
				.with(undefined, (): SQL[] => newestOrder(SORT_DIRECTION.DESC))
				.otherwise((search): SQL[] => [
					directed(relevanceRank(search), input.sortDir),
					...newestOrder(SORT_DIRECTION.DESC),
				]),
		)
		.with(OPPORTUNITY_SORT.COMPENSATION, (): SQL[] => [
			sql`${directed(compensationAmount, input.sortDir)} nulls last`,
			...newestOrder(SORT_DIRECTION.DESC),
		])
		.exhaustive();
