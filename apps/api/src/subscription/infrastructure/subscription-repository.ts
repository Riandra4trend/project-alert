import { A } from "@mobily/ts-belt";
import { SUBSCRIPTION_STATUS } from "@app/schemas";
import { and, eq, inArray, ne, not, sql } from "drizzle-orm";
import { Effect, Layer } from "effect";
import { match, P } from "ts-pattern";
import {
	SubscriptionRepo,
	type TSubscriptionRepo,
	type TSubscriptionRow,
} from "#/subscription/domain/subscription.ts";
import { subscriptionAccessWhere } from "#/subscription/infrastructure/subscription-access-where.ts";
import { subscriptionStatsQuery } from "#/subscription/infrastructure/subscription-stats-query.ts";
import { DbService } from "#/platform/db/db-service.ts";
import {
	subscription,
	subscriptionEvent,
} from "#/platform/db/tables/subscription.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

export const subscriptionRepoLayer = Layer.effect(
	SubscriptionRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const findByUserId: TSubscriptionRepo["findByUserId"] = (userId, lock) =>
			Effect.tryPromise({
				try: async (): Promise<TSubscriptionRow | null> => {
					const query = dbActive(db)
						.select()
						.from(subscription)
						.where(eq(subscription.userId, userId))
						.limit(1)
						.$dynamic();
					const [row] = await match(lock)
						.with(P.nullish, () => query)
						.otherwise((strength) => query.for(strength));
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const findByUserIds: TSubscriptionRepo["findByUserIds"] = (userIds) =>
			Effect.tryPromise({
				try: async (): Promise<readonly TSubscriptionRow[]> =>
					A.isEmpty(userIds)
						? []
						: dbActive(db)
								.select()
								.from(subscription)
								.where(inArray(subscription.userId, [...userIds])),
				catch: (cause) => new EDatabase({ cause }),
			});

		const insert: TSubscriptionRepo["insert"] = (userId, state, provider) =>
			Effect.tryPromise({
				try: async (): Promise<TSubscriptionRow | null> => {
					const [row] = await dbActive(db)
						.insert(subscription)
						.values({ ...state, userId, provider })
						.onConflictDoNothing({ target: subscription.userId })
						.returning();
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const update: TSubscriptionRepo["update"] = (id, state) =>
			Effect.tryPromise({
				try: async (): Promise<TSubscriptionRow> => {
					const [row] = await dbActive(db)
						.update(subscription)
						.set({ ...state, updatedAt: new Date() })
						.where(eq(subscription.id, id))
						.returning();
					return row as TSubscriptionRow;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const eventInsert: TSubscriptionRepo["eventInsert"] = (draft) =>
			Effect.tryPromise({
				try: async (): Promise<void> => {
					await dbActive(db)
						.insert(subscriptionEvent)
						.values({ ...draft, metadata: draft.metadata ?? null });
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const listLapsed: TSubscriptionRepo["listLapsed"] = (now, graceMs, limit) =>
			Effect.tryPromise({
				try: async (): Promise<readonly TSubscriptionRow[]> =>
					dbActive(db)
						.select()
						.from(subscription)
						.where(
							and(
								ne(subscription.status, SUBSCRIPTION_STATUS.EXPIRED),
								not(
									sql`coalesce(${subscriptionAccessWhere(now, graceMs)}, false)`,
								),
							),
						)
						.limit(limit)
						.for("update", { skipLocked: true }),
				catch: (cause) => new EDatabase({ cause }),
			});

		const stats: TSubscriptionRepo["stats"] = (now, graceMs) =>
			Effect.tryPromise({
				try: () => subscriptionStatsQuery(db, now, graceMs),
				catch: (cause) => new EDatabase({ cause }),
			});

		return SubscriptionRepo.of({
			findByUserId,
			findByUserIds,
			insert,
			update,
			eventInsert,
			listLapsed,
			stats,
		});
	}),
);
