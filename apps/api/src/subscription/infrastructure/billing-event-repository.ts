import { eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	BillingEventRepo,
	type TBillingEventRepo,
	type TBillingEventRow,
} from "#/subscription/domain/billing-event.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { billingEvent } from "#/platform/db/tables/billing.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

export const billingEventRepoLayer = Layer.effect(
	BillingEventRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const insertIfAbsent: TBillingEventRepo["insertIfAbsent"] = (draft) =>
			Effect.tryPromise({
				try: async (): Promise<TBillingEventRow | null> => {
					const [row] = await dbActive(db)
						.insert(billingEvent)
						.values(draft)
						.onConflictDoNothing({
							target: [billingEvent.provider, billingEvent.eventId],
						})
						.returning();
					return row === undefined
						? null
						: ({ ...row, type: draft.type } as TBillingEventRow);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const mark: TBillingEventRepo["mark"] = (id, status, error, processedAt) =>
			Effect.tryPromise({
				try: async (): Promise<void> => {
					await dbActive(db)
						.update(billingEvent)
						.set({ status, error, processedAt })
						.where(eq(billingEvent.id, id));
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return BillingEventRepo.of({ insertIfAbsent, mark });
	}),
);
