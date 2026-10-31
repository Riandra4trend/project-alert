import { A } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import { matchOpportunities } from "#/matching/application/match-opportunities.ts";
import {
	MatchCandidateRepo,
	type TMatchCandidateRepoId,
} from "#/matching/domain/match-candidates.ts";
import type { TMatchRepoId } from "#/matching/domain/match-repository.ts";
import type { TNotificationSchedulerId } from "#/notification/index.ts";
import type { TDbServiceId } from "#/platform/db/db-service.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";
import type { TEntitlementServiceId } from "#/subscription/index.ts";

export const MATCH_SWEEP = {
	GRACE_MS: 120_000,
	BATCH_SIZE: 100,
	MAX_BATCHES: 20,
	BATCH_KEY_PREFIX: "sweep",
} as const;

const KEY_SEPARATOR = ":";

export type TMatchSweepOutcome = {
	batches: number;
	opportunities: number;
	created: number;
};

const SWEEP_START: TMatchSweepOutcome = {
	batches: 0,
	opportunities: 0,
	created: 0,
};

type TSweepServices =
	| TMatchCandidateRepoId
	| TMatchRepoId
	| TEntitlementServiceId
	| TNotificationSchedulerId
	| TDbServiceId;

const sweepFrom = Effect.fnUntraced(function* (
	updatedBefore: Date,
	outcome: TMatchSweepOutcome,
): Effect.fn.Return<TMatchSweepOutcome, EDatabase | EQueue, TSweepServices> {
	if (outcome.batches >= MATCH_SWEEP.MAX_BATCHES) {
		return outcome;
	}

	const candidateRepo = yield* MatchCandidateRepo;
	const ids = yield* candidateRepo.pendingIds(
		updatedBefore,
		MATCH_SWEEP.BATCH_SIZE,
	);

	if (A.isEmpty(ids)) {
		return outcome;
	}

	const run = yield* matchOpportunities({
		opportunityIds: ids,
		batchKey: A.join(
			[
				MATCH_SWEEP.BATCH_KEY_PREFIX,
				updatedBefore.toISOString(),
				String(outcome.batches),
			],
			KEY_SEPARATOR,
		),
	});
	const next: TMatchSweepOutcome = {
		batches: outcome.batches + 1,
		opportunities: outcome.opportunities + ids.length,
		created: outcome.created + run.created,
	};

	return ids.length < MATCH_SWEEP.BATCH_SIZE
		? next
		: yield* sweepFrom(updatedBefore, next);
});

export const matchSweep = Effect.fn("matchSweep")(
	function* (): Effect.fn.Return<
		TMatchSweepOutcome,
		EDatabase | EQueue,
		TSweepServices
	> {
		const now = yield* Clock.currentTimeMillis;
		return yield* sweepFrom(new Date(now - MATCH_SWEEP.GRACE_MS), SWEEP_START);
	},
);
