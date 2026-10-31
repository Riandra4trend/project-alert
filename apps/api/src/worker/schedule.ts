import { CACHE_NAMESPACE, cacheKeyCreate } from "@app/cache";
import type { Effect } from "effect";
import { match } from "ts-pattern";
import { runtime, type TAppRuntimeServices } from "#/bootstrap/compose.ts";
import { logger } from "#/platform/observability/logger.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const MS_PER_SECOND = 1_000;
const MIN_LOCK_SECONDS = 1;
const LOCK_HEADROOM_SECONDS = 1;

const lockSecondsFor = (intervalMs: number): number =>
	Math.max(
		MIN_LOCK_SECONDS,
		Math.floor(intervalMs / MS_PER_SECOND) - LOCK_HEADROOM_SECONDS,
	);

export const scheduleEvery = (
	context: TWorkerContext,
	name: string,
	intervalMs: number,
	program: () => Effect.Effect<unknown, unknown, TAppRuntimeServices>,
): void => {
	const state = { running: false };
	const lockKey = cacheKeyCreate(CACHE_NAMESPACE.SCHEDULE_LOCK, name);

	const lockTake = (): Promise<boolean> =>
		context.cache
			.setIfAbsent(lockKey, lockSecondsFor(intervalMs), String(process.pid))
			.catch((cause: unknown): boolean => {
				logger.warn({ err: cause, schedule: name }, "schedule.lock.failed");
				return false;
			});

	const run = async (): Promise<void> => {
		state.running = true;
		await runtime
			.runPromise(program())
			.catch((cause: unknown): void => {
				logger.error({ err: cause, schedule: name }, "schedule.run.failed");
			})
			.finally((): void => {
				state.running = false;
			});
	};

	const tick = async (): Promise<void> =>
		match(state.running)
			.with(true, (): Promise<void> => Promise.resolve())
			.otherwise(async (): Promise<void> => {
				const owned = await lockTake();
				await match(owned)
					.with(true, (): Promise<void> => run())
					.otherwise((): Promise<void> => Promise.resolve());
			});

	void tick();
	setInterval((): void => {
		void tick();
	}, intervalMs).unref();
};
