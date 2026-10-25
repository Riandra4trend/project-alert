import { A, D } from "@mobily/ts-belt";
import { SOURCE_STATUS } from "@app/schemas";
import {
	and,
	asc,
	count,
	desc,
	eq,
	gte,
	isNull,
	lte,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import { Effect, Layer } from "effect";
import { DbService } from "#/platform/db/db-service.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source, sourceRun } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import {
	SourceRepo,
	type TSourceRepo,
	type TSourceWithStats,
} from "#/source/domain/source.ts";
import { sourceStatsAssemble } from "#/source/infrastructure/source-stats.ts";
import { sourceCatalogValues } from "#/source/infrastructure/source-catalog-values.ts";
import { EDatabase } from "#/shared/errors.ts";

const DUE_BATCH = 50;
const INSERTED = sql<boolean>`(xmax = 0)`;

export const sourceRepoLayer = Layer.effect(
	SourceRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const withStats = async (
			since: Date,
			sourceWhere: SQL | undefined,
			runWhere: SQL | undefined,
			countWhere: SQL | undefined,
		): Promise<readonly TSourceWithStats[]> => {
			const [rows, runs, counts] = await Promise.all([
				dbActive(db)
					.select()
					.from(source)
					.where(sourceWhere)
					.orderBy(asc(source.name)),
				dbActive(db)
					.select({ sourceId: sourceRun.sourceId, status: sourceRun.status })
					.from(sourceRun)
					.where(and(gte(sourceRun.createdAt, since), runWhere))
					.orderBy(desc(sourceRun.createdAt)),
				dbActive(db)
					.select({ sourceId: opportunity.sourceId, value: count() })
					.from(opportunity)
					.where(countWhere)
					.groupBy(opportunity.sourceId),
			]);
			return sourceStatsAssemble(rows, runs, counts);
		};

		const listWithStats: TSourceRepo["listWithStats"] = (since) =>
			Effect.tryPromise({
				try: () => withStats(since, undefined, undefined, undefined),
				catch: (cause) => new EDatabase({ cause }),
			});

		const findWithStats: TSourceRepo["findWithStats"] = (id, since) =>
			Effect.tryPromise({
				try: async () => {
					const found = await withStats(
						since,
						eq(source.id, id),
						eq(sourceRun.sourceId, id),
						eq(opportunity.sourceId, id),
					);
					return A.head(found) ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const findById: TSourceRepo["findById"] = (id) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.select()
						.from(source)
						.where(eq(source.id, id))
						.limit(1);
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const listPublic: TSourceRepo["listPublic"] = () =>
			Effect.tryPromise({
				try: () =>
					dbActive(db)
						.select()
						.from(source)
						.where(
							and(
								eq(source.enabled, true),
								eq(source.status, SOURCE_STATUS.ACTIVE),
							),
						)
						.orderBy(asc(source.name)),
				catch: (cause) => new EDatabase({ cause }),
			});

		const due: TSourceRepo["due"] = (now) =>
			Effect.tryPromise({
				try: () =>
					dbActive(db)
						.select()
						.from(source)
						.where(
							and(
								eq(source.enabled, true),
								eq(source.status, SOURCE_STATUS.ACTIVE),
								or(isNull(source.nextRunAt), lte(source.nextRunAt, now)),
							),
						)
						.orderBy(sql`${source.nextRunAt} asc nulls first`)
						.limit(DUE_BATCH),
				catch: (cause) => new EDatabase({ cause }),
			});

		const patch: TSourceRepo["patch"] = (id, changes) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.update(source)
						.set(D.merge(changes, { updatedAt: new Date() }))
						.where(eq(source.id, id))
						.returning();
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const catalogUpsert: TSourceRepo["catalogUpsert"] = (entries) =>
			Effect.tryPromise({
				try: async () => {
					const rows = A.isEmpty(entries)
						? []
						: await dbActive(db)
								.insert(source)
								.values([...A.map(entries, sourceCatalogValues)])
								.onConflictDoUpdate({
									target: source.id,
									set: {
										name: sql`excluded.name`,
										category: sql`excluded.category`,
										opportunityTypes: sql`excluded.opportunity_types`,
										websiteUrl: sql`excluded.website_url`,
										listingUrl: sql`excluded.listing_url`,
										termsUrl: sql`excluded.terms_url`,
										accessMethod: sql`excluded.access_method`,
										adapter: sql`excluded.adapter`,
										attribution: sql`excluded.attribution`,
										updatedAt: new Date(),
									},
								})
								.returning({ inserted: INSERTED });
					return A.length(A.filter(rows, (row): boolean => row.inserted));
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const knownOpportunityIds: TSourceRepo["knownOpportunityIds"] = (
			sourceId,
		) =>
			Effect.tryPromise({
				try: async () => {
					const rows = await dbActive(db)
						.select({ id: opportunity.sourceOpportunityId })
						.from(opportunity)
						.where(eq(opportunity.sourceId, sourceId));
					return new Set(A.map(rows, (row): string => row.id));
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return SourceRepo.of({
			listWithStats,
			findWithStats,
			findById,
			listPublic,
			due,
			patch,
			catalogUpsert,
			knownOpportunityIds,
		});
	}),
);
