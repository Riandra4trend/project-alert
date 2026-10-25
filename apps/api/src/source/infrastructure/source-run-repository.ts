import { RUN_ERROR_KIND, RUN_STATUS } from "@app/schemas";
import {
	and,
	count,
	desc,
	eq,
	getTableColumns,
	lt,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import { Effect, Layer } from "effect";
import { DbService } from "#/platform/db/db-service.ts";
import { source, sourceRun } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import {
	SourceRunRepo,
	type TSourceRunRepo,
} from "#/source/domain/source-run.ts";
import { EDatabase } from "#/shared/errors.ts";
import { offsetFor } from "#/shared/pagination.ts";

const durationMsUntil = (finishedAt: Date): SQL =>
	sql`greatest(0, floor(extract(epoch from (${finishedAt.toISOString()}::timestamptz - ${sourceRun.startedAt})) * 1000))::int`;

export const sourceRunRepoLayer = Layer.effect(
	SourceRunRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const create: TSourceRunRepo["create"] = (input) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.insert(sourceRun)
						.values({
							sourceId: input.sourceId,
							trigger: input.trigger,
							triggeredBy: input.triggeredBy,
							status: RUN_STATUS.QUEUED,
						})
						.returning();
					return row as typeof sourceRun.$inferSelect;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const findById: TSourceRunRepo["findById"] = (id) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.select()
						.from(sourceRun)
						.where(eq(sourceRun.id, id))
						.limit(1);
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const start: TSourceRunRepo["start"] = (id, startedAt) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.update(sourceRun)
						.set({ status: RUN_STATUS.RUNNING, startedAt })
						.where(
							and(
								eq(sourceRun.id, id),
								eq(sourceRun.status, RUN_STATUS.QUEUED),
							),
						)
						.returning();
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const finish: TSourceRunRepo["finish"] = (id, input) =>
			Effect.tryPromise({
				try: async () => {
					const [row] = await dbActive(db)
						.update(sourceRun)
						.set({ ...input, durationMs: durationMsUntil(input.finishedAt) })
						.where(eq(sourceRun.id, id))
						.returning();
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const list: TSourceRunRepo["list"] = (input) =>
			Effect.tryPromise({
				try: async () => {
					const where = and(
						input.sourceId === undefined
							? undefined
							: eq(sourceRun.sourceId, input.sourceId),
						input.status === undefined
							? undefined
							: eq(sourceRun.status, input.status),
					);
					const [items, [{ value: total }]] = await Promise.all([
						dbActive(db)
							.select({
								...getTableColumns(sourceRun),
								sourceName: source.name,
							})
							.from(sourceRun)
							.innerJoin(source, eq(source.id, sourceRun.sourceId))
							.where(where)
							.orderBy(desc(sourceRun.createdAt))
							.limit(input.pageSize)
							.offset(offsetFor(input)),
						dbActive(db)
							.select({ value: count() })
							.from(sourceRun)
							.where(where),
					]);
					return { items, total };
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const reapStale: TSourceRunRepo["reapStale"] = (input) =>
			Effect.tryPromise({
				try: async () => {
					const rows = await dbActive(db)
						.update(sourceRun)
						.set({
							status: RUN_STATUS.FAILED,
							finishedAt: input.now,
							errorKind: RUN_ERROR_KIND.INTERNAL,
							errorMessage: input.message,
						})
						.where(
							or(
								and(
									eq(sourceRun.status, RUN_STATUS.RUNNING),
									lt(sourceRun.startedAt, input.startedBefore),
								),
								and(
									eq(sourceRun.status, RUN_STATUS.QUEUED),
									lt(sourceRun.createdAt, input.startedBefore),
								),
							),
						)
						.returning({ id: sourceRun.id });
					return rows.length;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return SourceRunRepo.of({
			create,
			findById,
			start,
			finish,
			list,
			reapStale,
		});
	}),
);
