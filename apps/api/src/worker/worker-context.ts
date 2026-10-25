import type { TCacheClient } from "@app/cache";
import type { TJobDedupe } from "@app/queue";
import type { ConfirmChannel } from "amqplib";

export type TWorkerContext = {
	channel: ConfirmChannel;
	dedupe: TJobDedupe;
	cache: TCacheClient;
	tickMs: number;
	collectorConcurrency: number;
};
