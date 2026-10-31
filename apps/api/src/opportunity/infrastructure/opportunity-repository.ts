import { and, eq, isNull, sql } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	OpportunityRepo,
	type TOpportunityRepo,
} from "#/opportunity/domain/opportunity.ts";
import {
	matchQuery,
	provenanceQuery,
} from "#/opportunity/infrastructure/opportunity-detail-query.ts";
import { expireQuery } from "#/opportunity/infrastructure/opportunity-expire-query.ts";
import { facetsQuery } from "#/opportunity/infrastructure/opportunity-facets-query.ts";
import { opportunityOrderOf } from "#/opportunity/infrastructure/opportunity-list-order.ts";
import {
	listingLockedWhere,
	listingUnlockedWhere,
	opportunityFilterWhere,
	opportunityVisibleWhere,
} from "#/opportunity/infrastructure/opportunity-list-where.ts";
import {
	opportunityRowColumns,
	savedFlagOf,
} from "#/opportunity/infrastructure/opportunity-row-select.ts";
import { DbService } from "#/platform/db/db-service.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";
import { offsetFor } from "#/shared/pagination.ts";

const INT_ZERO = 0;

export const opportunityRepoLayer = Layer.effect(
	OpportunityRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const list: TOpportunityRepo["list"] = (input, scope) => {
			const filtered = and(
				opportunityVisibleWhere,
				opportunityFilterWhere(input, scope.now),
			);
			return Effect.tryPromise({
				try: async () => {
					const [items, [counts]] = await Promise.all([
						dbActive(db)
							.select({
								...opportunityRowColumns,
								saved: savedFlagOf(scope.viewerId),
							})
							.from(opportunity)
							.innerJoin(source, eq(source.id, opportunity.sourceId))
							.leftJoin(
								opportunityJob,
								eq(opportunityJob.opportunityId, opportunity.id),
							)
							.leftJoin(
								opportunityProject,
								eq(opportunityProject.opportunityId, opportunity.id),
							)
							.where(and(filtered, listingUnlockedWhere(scope.cutoff)))
							.orderBy(...opportunityOrderOf(input))
							.limit(input.pageSize)
							.offset(offsetFor(input)),
						dbActive(db)
							.select({
								total: sql<number>`(count(*) filter (where ${listingUnlockedWhere(scope.cutoff)}))::int`,
								hiddenCount: sql<number>`(count(*) filter (where ${listingLockedWhere(scope.cutoff)}))::int`,
							})
							.from(opportunity)
							.leftJoin(
								opportunityJob,
								eq(opportunityJob.opportunityId, opportunity.id),
							)
							.leftJoin(
								opportunityProject,
								eq(opportunityProject.opportunityId, opportunity.id),
							)
							.where(filtered),
					]);
					return {
						items,
						total: counts?.total ?? INT_ZERO,
						hiddenCount: counts?.hiddenCount ?? INT_ZERO,
					};
				},
				catch: (cause) => new EDatabase({ cause }),
			});
		};

		const facets: TOpportunityRepo["facets"] = (input, scope) =>
			Effect.tryPromise({
				try: () =>
					facetsQuery(
						dbActive(db),
						and(
							opportunityVisibleWhere,
							listingUnlockedWhere(scope.cutoff),
							opportunityFilterWhere(input, scope.now),
						),
					),
				catch: (cause) => new EDatabase({ cause }),
			});

		const findDetail: TOpportunityRepo["findDetail"] = (id, viewerId) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.select({
							...opportunityRowColumns,
							saved: savedFlagOf(viewerId),
							descriptionText: opportunity.descriptionText,
							applicationDeadline: opportunity.applicationDeadline,
							industry: opportunity.industry,
							tags: opportunity.tags,
							attribution: source.attribution,
							job: opportunityJob,
							project: opportunityProject,
						})
						.from(opportunity)
						.innerJoin(source, eq(source.id, opportunity.sourceId))
						.leftJoin(
							opportunityJob,
							eq(opportunityJob.opportunityId, opportunity.id),
						)
						.leftJoin(
							opportunityProject,
							eq(opportunityProject.opportunityId, opportunity.id),
						)
						.where(and(eq(opportunity.id, id), isNull(opportunity.hiddenAt)))
						.limit(1);
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const provenance: TOpportunityRepo["provenance"] = (canonicalId) =>
			Effect.tryPromise({
				try: () => provenanceQuery(dbActive(db), canonicalId),
				catch: (cause) => new EDatabase({ cause }),
			});

		const matchFor: TOpportunityRepo["matchFor"] = (userId, opportunityId) =>
			Effect.tryPromise({
				try: () => matchQuery(dbActive(db), userId, opportunityId),
				catch: (cause) => new EDatabase({ cause }),
			});

		const expire: TOpportunityRepo["expire"] = (now) =>
			Effect.tryPromise({
				try: () => expireQuery(dbActive(db), now),
				catch: (cause) => new EDatabase({ cause }),
			});

		return OpportunityRepo.of({
			list,
			facets,
			findDetail,
			provenance,
			matchFor,
			expire,
		});
	}),
);
