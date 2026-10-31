import { jobPublisherCreate, type TJobQueue } from "@app/queue";
import type { ConfirmChannel } from "amqplib";
import { Context, Effect, Layer } from "effect";
import { match, P } from "ts-pattern";
import { afterCommitDefer } from "#/platform/db/transaction.ts";
import { logger } from "#/platform/observability/logger.ts";
import type { TJobPayloadByQueue } from "#/platform/queue/job-payloads.ts";
import type { TQueueName } from "#/platform/queue/queue-names.ts";
import { QueueService } from "#/platform/queue/rabbitmq.ts";
import { SERVICE_TAG } from "#/platform/service-tags.ts";
import { EQueue } from "#/shared/errors.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TJobQueueService = {
	readonly publish: <TName extends TQueueName>(
		name: TName,
		payload: TJobPayloadByQueue[TName],
	) => Effect.Effect<void, EQueue>;
};

export type TJobQueueServiceId = TServiceId<typeof SERVICE_TAG.JOB_QUEUE>;

export const JobQueueService = Context.Service<
	TJobQueueServiceId,
	TJobQueueService
>(SERVICE_TAG.JOB_QUEUE);

type TPublishers = Map<string, Promise<TJobQueue<unknown>>>;

const AFTER_COMMIT_FAILED = "job.publish.after_commit_failed";

export const jobQueueServiceLayer = Layer.effect(
	JobQueueService,
	Effect.gen(function* () {
		const queue = yield* QueueService;
		const byChannel = new WeakMap<ConfirmChannel, TPublishers>();

		const publishersOf = (channel: ConfirmChannel): TPublishers =>
			match(byChannel.get(channel))
				.with(P.nullish, (): TPublishers => {
					const created: TPublishers = new Map();
					byChannel.set(channel, created);
					return created;
				})
				.otherwise((found): TPublishers => found);

		const publisherOf = (
			channel: ConfirmChannel,
			name: TQueueName,
		): Promise<TJobQueue<unknown>> => {
			const publishers = publishersOf(channel);
			return match(publishers.get(name))
				.with(P.nullish, (): Promise<TJobQueue<unknown>> => {
					const created = jobPublisherCreate<unknown>(name, channel);
					publishers.set(name, created);
					created.catch((): void => {
						publishers.delete(name);
					});
					return created;
				})
				.otherwise((found): Promise<TJobQueue<unknown>> => found);
		};

		const publishNow: TJobQueueService["publish"] = (name, payload) =>
			queue.channel().pipe(
				Effect.flatMap((channel) =>
					Effect.tryPromise({
						try: async (): Promise<void> => {
							const publisher = await publisherOf(channel, name);
							await publisher.add(payload);
						},
						catch: (cause): EQueue => new EQueue({ cause }),
					}),
				),
			);

		const publishAfterCommit = <TName extends TQueueName>(
			name: TName,
			payload: TJobPayloadByQueue[TName],
		): Promise<void> =>
			Effect.runPromise(publishNow(name, payload)).catch(
				(cause: unknown): void => {
					logger.error({ err: cause, queue: name }, AFTER_COMMIT_FAILED);
				},
			);

		const publish: TJobQueueService["publish"] = (name, payload) =>
			Effect.suspend(
				(): Effect.Effect<void, EQueue> =>
					match(afterCommitDefer(() => publishAfterCommit(name, payload)))
						.with(true, (): Effect.Effect<void, EQueue> => Effect.void)
						.otherwise(
							(): Effect.Effect<void, EQueue> => publishNow(name, payload),
						),
			);

		return JobQueueService.of({ publish });
	}),
);
