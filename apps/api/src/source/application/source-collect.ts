import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_STATUS, type TRunStatus } from "@app/schemas";
import { Clock, Effect } from "effect";
import { match } from "ts-pattern";
import type { TOpportunityIngestId } from "#/opportunity/index.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import type { TSourceCollectJob } from "#/platform/queue/job-payloads.ts";
import {
	ATTEMPT,
	collectAttempt,
} from "#/source/application/collect-attempt.ts";
import {
	runFail,
	runSkip,
	type TRunClose,
} from "#/source/application/collect-finish.ts";
import { collectIngest } from "#/source/application/collect-ingest.ts";
import { SourceRepo, type TSourceRepoId } from "#/source/domain/source.ts";
import { CREDENTIAL_REQUIREMENT } from "#/source/domain/source-adapter.ts";
import {
	SourceAdapterRegistry,
	type TSourceAdapterRegistryId,
} from "#/source/domain/source-adapter-registry.ts";
import {
	SourceFetcher,
	type TSourceFetcherId,
} from "#/source/domain/source-fetcher.ts";
import {
	SourceRunRepo,
	type TSourceRunRepoId,
} from "#/source/domain/source-run.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";

export type TSourceCollectOutcome = {
	runId: string;
	status: TRunStatus | null;
};

const NO_USAGE = { requests: 0, bytes: 0 } as const;
const NO_PAGES = 0;
const RUN_FETCHED_LOG = "source.run.fetched";

type TCollectFinishServices =
	| TSourceRepoId
	| TSourceRunRepoId
	| TOpportunityIngestId
	| TJobQueueServiceId;

export const sourceCollect = Effect.fn("sourceCollect")(function* (
	job: TSourceCollectJob,
): Effect.fn.Return<
	TSourceCollectOutcome,
	EDatabase | EQueue,
	| TSourceRepoId
	| TSourceRunRepoId
	| TSourceAdapterRegistryId
	| TSourceFetcherId
	| TOpportunityIngestId
	| TJobQueueServiceId
> {
	const sources = yield* SourceRepo;
	const runs = yield* SourceRunRepo;
	const registry = yield* SourceAdapterRegistry;
	const fetcher = yield* SourceFetcher;
	const ignored: TSourceCollectOutcome = { runId: job.runId, status: null };
	const run = yield* runs.findById(job.runId);
	const source = yield* sources.findById(job.sourceId);

	if (run === null || source === null || run.status !== RUN_STATUS.QUEUED) {
		return ignored;
	}

	const startedAt = new Date(yield* Clock.currentTimeMillis);
	const started = yield* runs.start(run.id, startedAt);

	if (started === null) {
		return ignored;
	}

	const adapter = registry.adapterOf(source.adapter);
	const spec = adapter?.credential ?? null;
	const credential = spec === null ? null : registry.credentialOf(spec.key);
	const closeAt = (finishedAt: Date): TRunClose => ({
		runId: run.id,
		source,
		finishedAt,
		usage: NO_USAGE,
		pages: NO_PAGES,
	});

	if (adapter === null) {
		yield* runSkip(closeAt(startedAt), SOURCE_MESSAGE.ADAPTER_MISSING);
		return { runId: run.id, status: RUN_STATUS.SKIPPED };
	}

	if (
		spec?.requirement === CREDENTIAL_REQUIREMENT.REQUIRED &&
		credential === null
	) {
		yield* runSkip(closeAt(startedAt), SOURCE_MESSAGE.CREDENTIAL_MISSING);
		return { runId: run.id, status: RUN_STATUS.SKIPPED };
	}

	const known = yield* sources.knownOpportunityIds(source.id);
	const runFetch = yield* fetcher.forRun({
		sourceId: source.id,
		allowedHosts: adapter.allowedHosts,
		rateLimitPerMinute: source.rateLimitPerMinute,
		timeoutMs: source.timeoutMs,
	});
	const outcome = yield* collectAttempt(adapter, {
		config: {
			sourceId: source.id,
			maxPages: source.maxPages,
			maxRecords: source.maxRecords,
			concurrency: source.concurrency,
			settings: source.config,
			credential,
		},
		fetch: runFetch.fetch,
		isKnown: (sourceOpportunityId: string): boolean =>
			known.has(sourceOpportunityId),
		now: startedAt,
	});
	const close = {
		...closeAt(new Date(yield* Clock.currentTimeMillis)),
		usage: runFetch.usage(),
	};

	yield* Effect.logInfo(RUN_FETCHED_LOG).pipe(
		Effect.annotateLogs({
			sourceId: source.id,
			runId: run.id,
			requests: close.usage.requests,
			bytes: close.usage.bytes,
		}),
	);

	const status = yield* match(outcome)
		.with(
			{ _tag: ATTEMPT.FAILED },
			(
				failed,
			): Effect.Effect<
				TRunStatus,
				EDatabase | EQueue,
				TCollectFinishServices
			> => runFail(close, failed).pipe(Effect.as(failed.status)),
		)
		.with(
			{ _tag: ATTEMPT.COLLECTED },
			(
				collected,
			): Effect.Effect<
				TRunStatus,
				EDatabase | EQueue,
				TCollectFinishServices
			> =>
				collectIngest(
					{ ...close, pages: collected.output.pages },
					collected.output,
				),
		)
		.exhaustive();

	return { runId: run.id, status };
});
