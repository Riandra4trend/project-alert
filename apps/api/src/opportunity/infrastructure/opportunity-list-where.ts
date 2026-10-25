import type { TOpportunityFilters } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	and,
	arrayOverlaps,
	eq,
	gt,
	gte,
	isNull,
	lte,
	notInArray,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import { HIDDEN_STATUSES } from "#/opportunity/domain/opportunity-expiry.ts";
import {
	daysAfter,
	daysBefore,
} from "#/opportunity/domain/opportunity-time.ts";
import { compensationWhere } from "#/opportunity/infrastructure/opportunity-compensation-where.ts";
import {
	countryWhere,
	regionWhere,
} from "#/opportunity/infrastructure/opportunity-location-where.ts";
import { containsWhere } from "#/platform/db/search.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

export const SEARCH_CONFIG = "english";

export const postedAt = sql<Date>`coalesce(${opportunity.publishedAt}, ${opportunity.firstSeenAt})`;

export const tsQueryOf = (search: string): SQL =>
	sql`websearch_to_tsquery(${SEARCH_CONFIG}::regconfig, ${search})`;

export const opportunityVisibleWhere: SQL | undefined = and(
	isNull(opportunity.hiddenAt),
	isNull(opportunity.duplicateOfId),
	notInArray(opportunity.status, [...HIDDEN_STATUSES]),
);

export const listingUnlockedWhere = (cutoff: Date | null): SQL =>
	cutoff === null ? sql`true` : lte(opportunity.firstSeenAt, cutoff);

export const listingLockedWhere = (cutoff: Date | null): SQL =>
	cutoff === null ? sql`false` : gt(opportunity.firstSeenAt, cutoff);

const optional = <TValue>(
	value: TValue | undefined,
	build: (found: TValue) => SQL | undefined,
): SQL | undefined => (value === undefined ? undefined : build(value));

const deadlineWhere = (now: Date, until: Date): SQL | undefined =>
	or(
		and(
			gte(opportunity.applicationDeadline, now),
			lte(opportunity.applicationDeadline, until),
		),
		and(
			gte(opportunityProject.proposalDeadline, now),
			lte(opportunityProject.proposalDeadline, until),
		),
	);

export const opportunityFilterWhere = (
	filters: TOpportunityFilters,
	now: Date,
): SQL | undefined =>
	and(
		optional(filters.type, (type): SQL => eq(opportunity.type, type)),
		optional(
			filters.search,
			(search): SQL => sql`${opportunity.searchVector} @@ ${tsQueryOf(search)}`,
		),
		optional(filters.skills, (skills): SQL | undefined =>
			A.isEmpty(skills)
				? undefined
				: arrayOverlaps(opportunity.skills, [...skills]),
		),
		optional(filters.country, countryWhere),
		optional(filters.region, regionWhere),
		optional(
			filters.remote,
			(remote): SQL => eq(opportunity.remoteType, remote),
		),
		optional(
			filters.category,
			(category): SQL => eq(opportunity.category, category),
		),
		optional(
			filters.seniority,
			(seniority): SQL => eq(opportunity.seniority, seniority),
		),
		optional(
			filters.employmentType,
			(employmentType): SQL =>
				eq(opportunityJob.employmentType, employmentType),
		),
		optional(
			filters.pricingModel,
			(pricingModel): SQL => eq(opportunityProject.pricingModel, pricingModel),
		),
		optional(
			filters.sourceId,
			(sourceId): SQL => eq(opportunity.sourceId, sourceId),
		),
		optional(
			filters.organization,
			(organization): SQL =>
				containsWhere(opportunity.organizationName, organization),
		),
		compensationWhere(filters),
		optional(
			filters.postedWithinDays,
			(days): SQL => gte(postedAt, daysBefore(now, days)),
		),
		optional(filters.deadlineWithinDays, (days): SQL | undefined =>
			deadlineWhere(now, daysAfter(now, days)),
		),
	);
