import { count, desc, eq, type SQL } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	OpportunityAdminRepo,
	type TOpportunityAdminRepo,
} from "#/opportunity/domain/opportunity-admin.ts";
import type { TOpportunityRow } from "#/opportunity/domain/opportunity.ts";
import {
	ADMIN_SORT_COLUMN,
	opportunityAdminWhere,
} from "#/opportunity/infrastructure/opportunity-admin-where.ts";
import {
	opportunityRowColumns,
	savedFlagOf,
} from "#/opportunity/infrastructure/opportunity-row-select.ts";
import { statsQuery } from "#/opportunity/infrastructure/opportunity-stats-query.ts";
import type { TDb } from "#/platform/db/client.ts";
import { DbService } from "#/platform/db/db-service.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";
import { offsetFor, orderFor, type TRowPage } from "#/shared/pagination.ts";

const INT_ZERO = 0;

const adminRowsQuery = (
	db: TDb,
	viewerId: string,
	where: SQL | undefined,
): Promise<TOpportunityRow[]> =>
	db
		.select({ ...opportunityRowColumns, saved: savedFlagOf(viewerId) })
		.from(opportunity)
		.innerJoin(source, eq(source.id, opportunity.sourceId))
		.leftJoin(opportunityJob, eq(opportunityJob.opportunityId, opportunity.id))
		.leftJoin(
			opportunityProject,
			eq(opportunityProject.opportunityId, opportunity.id),
		)
		.where(where);

export const opportunityAdminRepoLayer = Layer.effect(
	OpportunityAdminRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const list: TOpportunityAdminRepo["list"] = (input, viewerId) => {
			const where = opportunityAdminWhere(input);
			return Effect.tryPromise({
				try: async (): Promise<TRowPage<TOpportunityRow>> => {
					const [items, [totalRow]] = await Promise.all([
						dbActive(db)
							.select({
								...opportunityRowColumns,
								saved: savedFlagOf(viewerId),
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
							.where(where)
							.orderBy(
								orderFor(ADMIN_SORT_COLUMN[input.sortBy], input.sortDir),
								desc(opportunity.id),
							)
							.limit(input.pageSize)
							.offset(offsetFor(input)),
						dbActive(db)
							.select({ value: count() })
							.from(opportunity)
							.where(where),
					]);
					return { items, total: totalRow?.value ?? INT_ZERO };
				},
				catch: (cause) => new EDatabase({ cause }),
			});
		};

		const findById: TOpportunityAdminRepo["findById"] = (id, viewerId) =>
			Effect.tryPromise({
				try: async (): Promise<TOpportunityRow | null> => {
					const [row] = await adminRowsQuery(
						dbActive(db),
						viewerId,
						eq(opportunity.id, id),
					);
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const update: TOpportunityAdminRepo["update"] = (id, patch) =>
			Effect.tryPromise({
				try: async (): Promise<void> => {
					await dbActive(db)
						.update(opportunity)
						.set({ ...patch, updatedAt: new Date() })
						.where(eq(opportunity.id, id));
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const stats: TOpportunityAdminRepo["stats"] = (now) =>
			Effect.tryPromise({
				try: () => statsQuery(dbActive(db), now),
				catch: (cause) => new EDatabase({ cause }),
			});

		return OpportunityAdminRepo.of({ list, findById, update, stats });
	}),
);
