import { A } from "@mobily/ts-belt";
import { and, count, desc, eq, isNull, sql, type SQL } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	SavedOpportunityRepo,
	type TSavedOpportunityRepo,
	type TSavedRow,
} from "#/opportunity/domain/opportunity-saved.ts";
import { opportunityRowColumns } from "#/opportunity/infrastructure/opportunity-row-select.ts";
import { DbService } from "#/platform/db/db-service.ts";
import type { TDb } from "#/platform/db/client.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { savedOpportunity } from "#/platform/db/tables/saved.ts";
import { source } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";
import { offsetFor, type TRowPage } from "#/shared/pagination.ts";

const SAVED_TRUE = sql<boolean>`true`;
const INT_ZERO = 0;

const savedRowsQuery = async (
	db: TDb,
	where: SQL | undefined,
	limit: number,
	offset: number,
): Promise<readonly TSavedRow[]> => {
	const rows = await db
		.select({
			row: { ...opportunityRowColumns, saved: SAVED_TRUE },
			note: savedOpportunity.note,
			savedAt: savedOpportunity.createdAt,
		})
		.from(savedOpportunity)
		.innerJoin(opportunity, eq(opportunity.id, savedOpportunity.opportunityId))
		.innerJoin(source, eq(source.id, opportunity.sourceId))
		.leftJoin(opportunityJob, eq(opportunityJob.opportunityId, opportunity.id))
		.leftJoin(
			opportunityProject,
			eq(opportunityProject.opportunityId, opportunity.id),
		)
		.where(where)
		.orderBy(desc(savedOpportunity.createdAt))
		.limit(limit)
		.offset(offset);
	return A.map(
		rows,
		(found): TSavedRow => ({
			opportunity: found.row,
			note: found.note,
			savedAt: found.savedAt,
		}),
	);
};

export const savedOpportunityRepoLayer = Layer.effect(
	SavedOpportunityRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const list: TSavedOpportunityRepo["list"] = (input, userId) => {
			const where = and(
				eq(savedOpportunity.userId, userId),
				isNull(opportunity.hiddenAt),
				input.type === undefined ? undefined : eq(opportunity.type, input.type),
			);
			return Effect.tryPromise({
				try: async (): Promise<TRowPage<TSavedRow>> => {
					const [items, [totalRow]] = await Promise.all([
						savedRowsQuery(
							dbActive(db),
							where,
							input.pageSize,
							offsetFor(input),
						),
						dbActive(db)
							.select({ value: count() })
							.from(savedOpportunity)
							.innerJoin(
								opportunity,
								eq(opportunity.id, savedOpportunity.opportunityId),
							)
							.where(where),
					]);
					return { items, total: totalRow?.value ?? INT_ZERO };
				},
				catch: (cause) => new EDatabase({ cause }),
			});
		};

		const find: TSavedOpportunityRepo["find"] = (opportunityId, userId) =>
			Effect.tryPromise({
				try: async (): Promise<TSavedRow | null> => {
					const [row] = await savedRowsQuery(
						dbActive(db),
						and(
							eq(savedOpportunity.userId, userId),
							eq(savedOpportunity.opportunityId, opportunityId),
						),
						1,
						INT_ZERO,
					);
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const countOf: TSavedOpportunityRepo["count"] = (userId) =>
			Effect.tryPromise({
				try: async (): Promise<number> => {
					const [row] = await dbActive(db)
						.select({ value: count() })
						.from(savedOpportunity)
						.where(eq(savedOpportunity.userId, userId));
					return row?.value ?? INT_ZERO;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const isAvailable: TSavedOpportunityRepo["isAvailable"] = (opportunityId) =>
			Effect.tryPromise({
				try: async (): Promise<boolean> => {
					const rows = await dbActive(db)
						.select({ id: opportunity.id })
						.from(opportunity)
						.where(
							and(
								eq(opportunity.id, opportunityId),
								isNull(opportunity.hiddenAt),
							),
						)
						.limit(1);
					return !A.isEmpty(rows);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const save: TSavedOpportunityRepo["save"] = (input, userId) =>
			Effect.tryPromise({
				try: async (): Promise<void> => {
					const note = input.note ?? null;
					await dbActive(db)
						.insert(savedOpportunity)
						.values({ userId, opportunityId: input.opportunityId, note })
						.onConflictDoUpdate({
							target: [savedOpportunity.userId, savedOpportunity.opportunityId],
							set: { note: sql`coalesce(${note}, ${savedOpportunity.note})` },
						});
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const remove: TSavedOpportunityRepo["remove"] = (opportunityId, userId) =>
			Effect.tryPromise({
				try: async (): Promise<boolean> => {
					const rows = await dbActive(db)
						.delete(savedOpportunity)
						.where(
							and(
								eq(savedOpportunity.userId, userId),
								eq(savedOpportunity.opportunityId, opportunityId),
							),
						)
						.returning({ id: savedOpportunity.opportunityId });
					return !A.isEmpty(rows);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return SavedOpportunityRepo.of({
			list,
			find,
			count: countOf,
			isAvailable,
			save,
			remove,
		});
	}),
);
