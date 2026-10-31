import { A } from "@mobily/ts-belt";
import { jobWorkerCreate, type TJobRetryPolicy } from "@app/queue";
import type { Effect } from "effect";
import { runtime, type TAppRuntimeServices } from "#/bootstrap/compose.ts";
import { logger } from "#/platform/observability/logger.ts";
import type { TJobPayloadByQueue } from "#/platform/queue/job-payloads.ts";
import type { TQueueName } from "#/platform/queue/queue-names.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

export type TConsumeOptions = {
	consumers: number;
	retry?: TJobRetryPolicy;
};

const SINGLE_CONSUMER: TConsumeOptions = { consumers: 1 };

export const consume = async <TName extends TQueueName>(
	context: TWorkerContext,
	name: TName,
	program: (
		payload: TJobPayloadByQueue[TName],
	) => Effect.Effect<unknown, unknown, TAppRuntimeServices>,
	options: TConsumeOptions = SINGLE_CONSUMER,
): Promise<void> => {
	const slots = A.makeWithIndex(options.consumers, (index): number => index);

	await Promise.all(
		A.map(
			slots,
			(slot): Promise<void> =>
				jobWorkerCreate<TJobPayloadByQueue[TName]>({
					name,
					channel: context.channel,
					dedupe: context.dedupe,
					retry: options.retry,
					handler: async (payload): Promise<void> => {
						await runtime.runPromise(program(payload));
					},
					onError: (cause, message): void => {
						logger.error(
							{
								err: cause,
								queue: name,
								slot,
								messageId: message.properties.messageId,
							},
							"job.consume.failed",
						);
					},
				}),
		),
	);
};
