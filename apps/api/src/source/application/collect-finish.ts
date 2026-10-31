import { RUN_ERROR_KIND, RUN_STATUS, SOURCE_STATUS } from "@app/schemas";
import { Effect, Random } from "effect";
import type { TRunFailure } from "#/source/application/collect-attempt.ts";
import {
	SourceRepo,
	type TSourceRepoId,
	type TSourceRow,
} from "#/source/domain/source.ts";
import type { TFetchUsage } from "#/source/domain/source-fetcher.ts";
import {
	SourceRunRepo,
	type TSourceRunFinish,
	type TSourceRunRepoId,
} from "#/source/domain/source-run.ts";
import {
	nextRunAfterFailure,
	nextRunAfterSuccess,
	statusAfterFailure,
} from "#/source/domain/source-schedule.ts";
import type { EDatabase } from "#/shared/errors.ts";

export type TRunClose = {
	runId: string;
	source: TSourceRow;
	finishedAt: Date;
	usage: TFetchUsage;
	pages: number;
};

const AUTO_PAUSED_LOG = "source.auto_paused";

export const emptyFinish = (close: TRunClose): TSourceRunFinish => ({
	status: RUN_STATUS.SUCCEEDED,
	finishedAt: close.finishedAt,
	pagesFetched: close.pages,
	requestsMade: close.usage.requests,
	itemsSeen: 0,
	itemsCreated: 0,
	itemsUpdated: 0,
	itemsUnchanged: 0,
	itemsInvalid: 0,
	errorKind: null,
	errorMessage: null,
});

export const runSkip = Effect.fnUntraced(function* (
	close: TRunClose,
	message: string,
): Effect.fn.Return<void, EDatabase, TSourceRepoId | TSourceRunRepoId> {
	const sources = yield* SourceRepo;
	const runs = yield* SourceRunRepo;
	const random = yield* Random.next;

	yield* runs.finish(close.runId, {
		...emptyFinish(close),
		status: RUN_STATUS.SKIPPED,
		errorKind: RUN_ERROR_KIND.CONFIG,
		errorMessage: message,
	});
	yield* sources.patch(close.source.id, {
		lastRunAt: close.finishedAt,
		lastError: message,
		nextRunAt: nextRunAfterSuccess(
			close.finishedAt,
			close.source.intervalMinutes,
			random,
		),
	});
});

export const runFail = Effect.fnUntraced(function* (
	close: TRunClose,
	failed: TRunFailure,
): Effect.fn.Return<void, EDatabase, TSourceRepoId | TSourceRunRepoId> {
	const sources = yield* SourceRepo;
	const runs = yield* SourceRunRepo;
	const random = yield* Random.next;
	const source = close.source;
	const failures = source.consecutiveFailures + 1;
	const status = statusAfterFailure(
		source.status,
		failures,
		source.failureThreshold,
	);

	yield* runs.finish(close.runId, {
		...emptyFinish(close),
		status: failed.status,
		errorKind: failed.errorKind,
		errorMessage: failed.message,
	});
	yield* sources.patch(source.id, {
		consecutiveFailures: failures,
		status,
		lastRunAt: close.finishedAt,
		lastError: failed.message,
		nextRunAt: nextRunAfterFailure(
			close.finishedAt,
			source.intervalMinutes,
			failures,
			random,
		),
	});

	if (
		status === SOURCE_STATUS.PAUSED &&
		source.status !== SOURCE_STATUS.PAUSED
	) {
		yield* Effect.logError(AUTO_PAUSED_LOG).pipe(
			Effect.annotateLogs({
				sourceId: source.id,
				consecutiveFailures: failures,
				errorKind: failed.errorKind,
			}),
		);
	}
});

export const runSucceed = Effect.fnUntraced(function* (
	close: TRunClose,
	finish: TSourceRunFinish,
): Effect.fn.Return<void, EDatabase, TSourceRepoId | TSourceRunRepoId> {
	const sources = yield* SourceRepo;
	const runs = yield* SourceRunRepo;
	const random = yield* Random.next;

	yield* runs.finish(close.runId, finish);
	yield* sources.patch(close.source.id, {
		consecutiveFailures: 0,
		lastRunAt: close.finishedAt,
		lastSuccessAt: close.finishedAt,
		lastError: null,
		nextRunAt: nextRunAfterSuccess(
			close.finishedAt,
			close.source.intervalMinutes,
			random,
		),
	});
});
