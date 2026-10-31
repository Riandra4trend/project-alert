import { A, D } from "@mobily/ts-belt";
import type { TPlan } from "@app/schemas";
import { asc, eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import { match } from "ts-pattern";
import {
	PLAN_SCOPE,
	PlanRepo,
	type TPlanRepo,
} from "#/subscription/domain/plan.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { plan } from "#/platform/db/tables/subscription.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

type TPlanRow = typeof plan.$inferSelect;

const planOf = (row: TPlanRow): TPlan => ({
	code: row.code,
	name: row.name,
	description: row.description,
	priceCents: row.priceCents,
	currency: row.currency,
	interval: row.interval,
	trialDays: row.trialDays,
	entitlements: row.entitlements,
	active: row.active,
	sortOrder: row.sortOrder,
});

export const planRepoLayer = Layer.effect(
	PlanRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const list: TPlanRepo["list"] = (scope) =>
			Effect.tryPromise({
				try: async (): Promise<readonly TPlan[]> => {
					const query = dbActive(db).select().from(plan).$dynamic();
					const scoped = match(scope)
						.with(PLAN_SCOPE.ACTIVE, () => query.where(eq(plan.active, true)))
						.with(PLAN_SCOPE.ALL, () => query)
						.exhaustive();
					const rows = await scoped.orderBy(
						asc(plan.sortOrder),
						asc(plan.code),
					);
					return A.map(rows, planOf);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const findByCode: TPlanRepo["findByCode"] = (code) =>
			Effect.tryPromise({
				try: async (): Promise<TPlan | null> => {
					const [row] = await dbActive(db)
						.select()
						.from(plan)
						.where(eq(plan.code, code))
						.limit(1);
					return row === undefined ? null : planOf(row);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const insertMissing: TPlanRepo["insertMissing"] = (plans) =>
			Effect.tryPromise({
				try: async (): Promise<number> => {
					const inserted = await dbActive(db)
						.insert(plan)
						.values([...plans])
						.onConflictDoNothing({ target: plan.code })
						.returning({ code: plan.code });
					return inserted.length;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const update: TPlanRepo["update"] = ({ code, ...patch }) =>
			Effect.tryPromise({
				try: async (): Promise<TPlan | null> => {
					const changes = D.filter(
						patch,
						(value): boolean => value !== undefined,
					);
					const [row] = await dbActive(db)
						.update(plan)
						.set({ ...changes, updatedAt: new Date() })
						.where(eq(plan.code, code))
						.returning();
					return row === undefined ? null : planOf(row);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return PlanRepo.of({ list, findByCode, insertMissing, update });
	}),
);
