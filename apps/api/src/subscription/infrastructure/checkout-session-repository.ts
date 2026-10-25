import { eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import { match, P } from "ts-pattern";
import {
	CheckoutSessionRepo,
	type TCheckoutSessionRepo,
	type TCheckoutSessionRow,
} from "#/subscription/domain/checkout-session.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { checkoutSession } from "#/platform/db/tables/billing.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

export const checkoutSessionRepoLayer = Layer.effect(
	CheckoutSessionRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const create: TCheckoutSessionRepo["create"] = (draft) =>
			Effect.tryPromise({
				try: async (): Promise<TCheckoutSessionRow> => {
					const [row] = await dbActive(db)
						.insert(checkoutSession)
						.values(draft)
						.returning();
					return row as TCheckoutSessionRow;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const findById: TCheckoutSessionRepo["findById"] = (id, lock) =>
			Effect.tryPromise({
				try: async (): Promise<TCheckoutSessionRow | null> => {
					const query = dbActive(db)
						.select()
						.from(checkoutSession)
						.where(eq(checkoutSession.id, id))
						.limit(1)
						.$dynamic();
					const [row] = await match(lock)
						.with(P.nullish, () => query)
						.otherwise((strength) => query.for(strength));
					return row ?? null;
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const markStatus: TCheckoutSessionRepo["markStatus"] = (
			id,
			status,
			completedAt,
		) =>
			Effect.tryPromise({
				try: async (): Promise<void> => {
					await dbActive(db)
						.update(checkoutSession)
						.set({ status, completedAt })
						.where(eq(checkoutSession.id, id));
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return CheckoutSessionRepo.of({ create, findById, markStatus });
	}),
);
