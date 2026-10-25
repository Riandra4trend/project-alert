import {
	OPPORTUNITY_ADMIN_SORT,
	type TOpportunityAdminListInput,
	type TOpportunityAdminSort,
} from "@app/schemas";
import { and, eq, isNotNull, isNull, or, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { match } from "ts-pattern";
import { containsWhere } from "#/platform/db/search.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

export const ADMIN_SORT_COLUMN: Record<TOpportunityAdminSort, AnyPgColumn> = {
	[OPPORTUNITY_ADMIN_SORT.FIRST_SEEN_AT]: opportunity.firstSeenAt,
	[OPPORTUNITY_ADMIN_SORT.LAST_SEEN_AT]: opportunity.lastSeenAt,
	[OPPORTUNITY_ADMIN_SORT.PUBLISHED_AT]: opportunity.publishedAt,
};

const searchWhere = (search: string | undefined): SQL | undefined =>
	match(search)
		.with(undefined, (): undefined => undefined)
		.otherwise((value): SQL | undefined =>
			or(
				containsWhere(opportunity.title, value),
				containsWhere(opportunity.organizationName, value),
				eq(opportunity.sourceOpportunityId, value),
			),
		);

const hiddenWhere = (hidden: boolean | undefined): SQL | undefined =>
	match(hidden)
		.with(undefined, (): undefined => undefined)
		.with(true, (): SQL => isNotNull(opportunity.hiddenAt))
		.with(false, (): SQL => isNull(opportunity.hiddenAt))
		.exhaustive();

export const opportunityAdminWhere = (
	input: TOpportunityAdminListInput,
): SQL | undefined =>
	and(
		searchWhere(input.search),
		input.type === undefined ? undefined : eq(opportunity.type, input.type),
		input.sourceId === undefined
			? undefined
			: eq(opportunity.sourceId, input.sourceId),
		input.status === undefined
			? undefined
			: eq(opportunity.status, input.status),
		input.quality === undefined
			? undefined
			: eq(opportunity.qualityStatus, input.quality),
		hiddenWhere(input.hidden),
		input.duplicatesOnly === true
			? isNotNull(opportunity.duplicateOfId)
			: undefined,
	);
