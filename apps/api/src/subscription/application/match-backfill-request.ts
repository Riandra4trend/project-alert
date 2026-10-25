import { Clock, Effect } from "effect";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import type { EQueue } from "#/shared/errors.ts";

export const matchBackfillRequest = Effect.fn("matchBackfillRequest")(
	function* (
		userId: string,
	): Effect.fn.Return<void, EQueue, TJobQueueServiceId> {
		const jobs = yield* JobQueueService;
		const nowMs = yield* Clock.currentTimeMillis;

		yield* jobs.publish(QUEUE_NAME.MATCH_BACKFILL, {
			userId,
			requestedAt: new Date(nowMs).toISOString(),
		});
	},
);
