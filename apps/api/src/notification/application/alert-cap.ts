import { CACHE_NAMESPACE, cacheKeyCreate } from "@app/cache";
import { Effect } from "effect";
import { NOTIFICATION_POLICY } from "#/notification/domain/notification.ts";
import { CacheService, type TCacheServiceId } from "#/platform/cache/redis.ts";

const UTC_DATE_LENGTH = 10;
const CAP_UNAVAILABLE = "notification.cap.unavailable";

export const alertCapKeyOf = (userId: string, now: Date): string =>
	cacheKeyCreate(
		CACHE_NAMESPACE.ALERT_CAP,
		userId,
		now.toISOString().slice(0, UTC_DATE_LENGTH),
	);

export const alertCapTake = (
	userId: string,
	cap: number,
	now: Date,
): Effect.Effect<boolean, never, TCacheServiceId> =>
	Effect.gen(function* () {
		const { client } = yield* CacheService;
		const key = alertCapKeyOf(userId, now);
		const used = yield* Effect.tryPromise(async (): Promise<number> => {
			const count = await client.incr(key);
			await client.expire(key, NOTIFICATION_POLICY.CAP_TTL_SECONDS);
			return count;
		});
		return used <= cap;
	}).pipe(
		Effect.catch((error) =>
			Effect.logWarning(CAP_UNAVAILABLE, userId, error).pipe(Effect.as(true)),
		),
	);
