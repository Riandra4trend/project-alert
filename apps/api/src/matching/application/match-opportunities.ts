import { A } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import { matchAlertedProfiles } from "#/matching/application/match-alerted.ts";
import { matchInsertsFor } from "#/matching/application/match-inserts.ts";
import {
	MatchCandidateRepo,
	type TMatchCandidateRepoId,
} from "#/matching/domain/match-candidates.ts";
import {
	MatchRepo,
	type TMatchCreated,
	type TMatchRepoId,
} from "#/matching/domain/match-repository.ts";
import {
	NotificationScheduler,
	type TMatchedAlert,
	type TNotificationSchedulerId,
} from "#/notification/index.ts";
import type { TDbServiceId } from "#/platform/db/db-service.ts";
import { transactional } from "#/platform/db/transaction.ts";
import type { TOpportunityMatchJob } from "#/platform/queue/job-payloads.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";
import type { TEntitlementServiceId } from "#/subscription/index.ts";

export type TMatchRunOutcome = {
	opportunities: number;
	candidates: number;
	matched: number;
	created: number;
};

const SPAN_ATTRIBUTE = { BATCH_KEY: "matching.batchKey" } as const;

const alertOf = (row: TMatchCreated): TMatchedAlert => ({
	userId: row.userId,
	opportunityId: row.opportunityId,
	matchId: row.id,
	score: row.score,
});

export const matchOpportunities = Effect.fn("matchOpportunities")(function* (
	job: TOpportunityMatchJob,
): Effect.fn.Return<
	TMatchRunOutcome,
	EDatabase | EQueue,
	| TMatchCandidateRepoId
	| TMatchRepoId
	| TEntitlementServiceId
	| TNotificationSchedulerId
	| TDbServiceId
> {
	const candidateRepo = yield* MatchCandidateRepo;
	const matchRepo = yield* MatchRepo;
	const scheduler = yield* NotificationScheduler;
	yield* Effect.annotateCurrentSpan(SPAN_ATTRIBUTE.BATCH_KEY, job.batchKey);

	const ids = A.uniq(job.opportunityIds);
	const opportunities = A.isEmpty(ids)
		? []
		: yield* candidateRepo.opportunitiesByIds(ids);
	const profiles = A.isEmpty(opportunities)
		? []
		: yield* candidateRepo.profilesFor(opportunities);
	const alerted = yield* matchAlertedProfiles(profiles);
	const now = new Date(yield* Clock.currentTimeMillis);
	const inserts = matchInsertsFor(opportunities, alerted, now);

	const created = yield* transactional(
		Effect.gen(function* () {
			const rows = yield* matchRepo.insertMany(inserts);
			yield* A.isEmpty(rows)
				? Effect.void
				: scheduler.scheduleMatches(A.map(rows, alertOf));
			yield* A.isEmpty(ids) ? Effect.void : matchRepo.markMatched(ids);
			return rows;
		}),
	);

	return {
		opportunities: opportunities.length,
		candidates: alerted.length,
		matched: inserts.length,
		created: created.length,
	};
});
