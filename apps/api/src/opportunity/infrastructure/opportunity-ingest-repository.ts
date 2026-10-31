import { randomUUID } from "node:crypto";
import { A } from "@mobily/ts-belt";
import { and, eq, inArray } from "drizzle-orm";
import { Effect, Layer } from "effect";
import type { TOpportunityDraft } from "#/opportunity/domain/opportunity-draft.ts";
import {
	OpportunityIngest,
	type TIngestOutcome,
	type TOpportunityIngest,
} from "#/opportunity/domain/opportunity-ingest.ts";
import {
	ingestOutcomeOf,
	ingestOutcomesMerge,
} from "#/opportunity/domain/opportunity-ingest-outcome.ts";
import {
	INGEST_CHUNK_SIZE,
	ingestPlan,
	sourceKeyOf,
	type TFingerprintedDraft,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";
import { fingerprintOf } from "#/opportunity/domain/opportunity-normalize.ts";
import {
	candidatesLoad,
	existingLoad,
} from "#/opportunity/infrastructure/opportunity-ingest-load.ts";
import { planApply } from "#/opportunity/infrastructure/opportunity-ingest-queries.ts";
import type { TDb } from "#/platform/db/client.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

const chunkRun = async (
	db: TDb,
	drafts: readonly TOpportunityDraft[],
	seenAt: Date,
): Promise<TIngestOutcome> => {
	const items = A.map(
		drafts,
		(draft): TFingerprintedDraft => ({
			draft,
			fingerprint: fingerprintOf(draft),
		}),
	);
	const existing = await existingLoad(db, items);
	const freshKeys = A.uniq(
		A.filterMap(items, (item): string | undefined =>
			existing.has(
				sourceKeyOf(item.draft.sourceId, item.draft.sourceOpportunityId),
			)
				? undefined
				: item.fingerprint.dedupeKey,
		),
	);
	const candidates = await candidatesLoad(db, freshKeys, seenAt);
	const steps = ingestPlan(items, existing, candidates, seenAt, randomUUID);
	await planApply(db, steps, seenAt);
	return ingestOutcomeOf(steps);
};

export const opportunityIngestLayer = Layer.effect(
	OpportunityIngest,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const chunkIngest = (
			drafts: readonly TOpportunityDraft[],
			seenAt: Date,
		): Effect.Effect<TIngestOutcome, EDatabase> =>
			Effect.tryPromise({
				try: () =>
					dbActive(db).transaction(
						(tx): Promise<TIngestOutcome> =>
							chunkRun(tx as TDb, drafts, seenAt),
					),
				catch: (cause) => new EDatabase({ cause }),
			});

		const upsertBatch: TOpportunityIngest["upsertBatch"] = (drafts, seenAt) =>
			Effect.forEach(
				A.splitEvery(drafts, INGEST_CHUNK_SIZE),
				(chunk): Effect.Effect<TIngestOutcome, EDatabase> =>
					chunkIngest(chunk, seenAt),
			).pipe(Effect.map(ingestOutcomesMerge));

		const knownSourceIds: TOpportunityIngest["knownSourceIds"] = (
			sourceId,
			sourceOpportunityIds,
		) =>
			A.isEmpty(sourceOpportunityIds)
				? Effect.succeed(new Set<string>())
				: Effect.tryPromise({
						try: async () => {
							const rows = await dbActive(db)
								.select({ id: opportunity.sourceOpportunityId })
								.from(opportunity)
								.where(
									and(
										eq(opportunity.sourceId, sourceId),
										inArray(opportunity.sourceOpportunityId, [
											...sourceOpportunityIds,
										]),
									),
								);
							return new Set(A.map(rows, (row): string => row.id));
						},
						catch: (cause) => new EDatabase({ cause }),
					});

		return OpportunityIngest.of({ upsertBatch, knownSourceIds });
	}),
);
