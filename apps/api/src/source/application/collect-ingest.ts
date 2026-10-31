import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_STATUS, type TRunStatus } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import {
	OpportunityIngest,
	type TOpportunityIngestId,
} from "#/opportunity/index.ts";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import {
	emptyFinish,
	runSucceed,
	type TRunClose,
} from "#/source/application/collect-finish.ts";
import type { TSourceRepoId } from "#/source/domain/source.ts";
import type { TAdapterOutput } from "#/source/domain/source-adapter.ts";
import type { TSourceRunRepoId } from "#/source/domain/source-run.ts";
import { draftBatchPrepare } from "#/source/domain/draft-batch.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";

export const MATCH_CHUNK = 100;
const MESSAGE_LIMIT = 1_000;
const WARNINGS_SHOWN = 5;
const MESSAGE_SEPARATOR = " | ";

const partialMessage = (
	warnings: readonly string[],
	invalid: number,
	capped: boolean,
): string | null => {
	const parts = [
		...A.take(warnings, WARNINGS_SHOWN),
		...(invalid > 0 ? [SOURCE_MESSAGE.RUN_INVALID_RECORDS] : []),
		...(capped ? [SOURCE_MESSAGE.RUN_RECORDS_CAPPED] : []),
	];
	return A.isEmpty(parts)
		? null
		: A.join(parts, MESSAGE_SEPARATOR).slice(0, MESSAGE_LIMIT);
};

export const collectIngest = Effect.fnUntraced(function* (
	close: TRunClose,
	output: TAdapterOutput,
): Effect.fn.Return<
	TRunStatus,
	EDatabase | EQueue,
	TSourceRepoId | TSourceRunRepoId | TOpportunityIngestId | TJobQueueServiceId
> {
	const ingest = yield* OpportunityIngest;
	const queue = yield* JobQueueService;
	const source = close.source;
	const batch = draftBatchPrepare(output.drafts, {
		sourceId: source.id,
		opportunityTypes: source.opportunityTypes,
		maxRecords: source.maxRecords,
	});
	const outcome = yield* ingest.upsertBatch(batch.valid, close.finishedAt);

	yield* Effect.forEach(
		A.splitEvery(outcome.matchableIds, MATCH_CHUNK),
		(opportunityIds, index): Effect.Effect<void, EQueue> =>
			queue.publish(QUEUE_NAME.OPPORTUNITY_MATCH, {
				opportunityIds,
				batchKey: `${close.runId}:${index}`,
			}),
	);

	const invalid = output.invalid + batch.invalid;
	const message = partialMessage(output.warnings, invalid, batch.capped);
	const status = message === null ? RUN_STATUS.SUCCEEDED : RUN_STATUS.PARTIAL;

	yield* runSucceed(close, {
		...emptyFinish(close),
		status,
		itemsSeen: A.length(output.drafts) + output.invalid,
		itemsCreated: outcome.created,
		itemsUpdated: outcome.updated,
		itemsUnchanged: outcome.unchanged,
		itemsInvalid: invalid,
		errorMessage: message,
	});

	return status;
});
