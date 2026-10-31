import { A } from "@mobily/ts-belt";
import { and, count, desc, eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	SavedSearchRepo,
	type TSavedSearchRepo,
	type TSavedSearchRow,
} from "#/opportunity/domain/opportunity-saved.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { savedSearch } from "#/platform/db/tables/saved.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

const INT_ZERO = 0;

export const savedSearchRepoLayer = Layer.effect(
	SavedSearchRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const list: TSavedSearchRepo["list"] = (userId) =>
			Effect.tryPromise({
				try: (): Promise<TSavedSearchRow[]> =>
					dbActive(db)
						.select()
						.from(savedSearch)
						.where(eq(savedSearch.userId, userId))
						.orderBy(desc(savedSearch.createdAt)),
				catch: (cause) => new EDatabase({ cause }),
			});

		const countOf: TSavedSearchRepo["count"] = (userId) =>
			Effect.tryPromise({
				try: async (): Promise<number> => {
					const [row] = await dbActive(db)
						.select({ value: count() })
						.from(savedSearch)
						.where(eq(savedSearch.userId, userId));
					return row?.value ?? INT_ZERO;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const create: TSavedSearchRepo["create"] = (input, userId) =>
			Effect.tryPromise({
				try: async (): Promise<TSavedSearchRow> => {
					const [row] = await dbActive(db)
						.insert(savedSearch)
						.values({ userId, name: input.name, filters: input.filters })
						.returning();
					return row as TSavedSearchRow;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const remove: TSavedSearchRepo["remove"] = (id, userId) =>
			Effect.tryPromise({
				try: async (): Promise<boolean> => {
					const rows = await dbActive(db)
						.delete(savedSearch)
						.where(and(eq(savedSearch.id, id), eq(savedSearch.userId, userId)))
						.returning({ id: savedSearch.id });
					return !A.isEmpty(rows);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return SavedSearchRepo.of({ list, count: countOf, create, remove });
	}),
);
