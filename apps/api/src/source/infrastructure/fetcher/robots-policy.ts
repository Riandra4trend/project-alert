import { CACHE_NAMESPACE, cacheKeyCreate, type TCacheClient } from "@app/cache";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import robotsParser from "robots-parser";
import { match, P } from "ts-pattern";
import type { EFetch } from "#/source/domain/source-errors.ts";
import type { TFetchPolicy } from "#/source/infrastructure/fetcher/fetch-policy.ts";
import {
	statusIsOk,
	type TExchangeResult,
} from "#/source/infrastructure/fetcher/http-exchange.ts";

export type TRobotsRules = {
	unavailable: boolean;
	allows: (url: string) => boolean;
	crawlDelaySeconds: number | null;
};

export type TRobotsDeps = {
	cache: TCacheClient;
	userAgent: string;
	policy: TFetchPolicy;
	download: (url: URL) => Effect.Effect<TExchangeResult, EFetch>;
};

const ROBOTS_PATH = "/robots.txt";
const ALLOW_ALL_BODY = "";
const ALLOW_ALL_STATUSES: readonly number[] = [404, 410];

const UNAVAILABLE: TRobotsRules = {
	unavailable: true,
	allows: (): boolean => false,
	crawlDelaySeconds: null,
};

const rulesOf = (
	robotsUrl: string,
	body: string,
	userAgent: string,
): TRobotsRules => {
	const parsed = robotsParser(robotsUrl, body);
	return {
		unavailable: false,
		allows: (url: string): boolean =>
			parsed.isAllowed(url, userAgent) !== false,
		crawlDelaySeconds: parsed.getCrawlDelay(userAgent) ?? null,
	};
};

const bodyOf = (result: TExchangeResult): string | null =>
	match(result.status)
		.when(statusIsOk, (): string => result.body)
		.when(
			(status): boolean => A.includes(ALLOW_ALL_STATUSES, status),
			(): string => ALLOW_ALL_BODY,
		)
		.otherwise((): null => null);

const cacheRead = (cache: TCacheClient, key: string): Promise<string | null> =>
	cache.get(key).catch((): null => null);

const cacheWrite = async (
	cache: TCacheClient,
	key: string,
	seconds: number,
	body: string,
): Promise<void> => {
	await cache.setex(key, seconds, body).catch((): undefined => undefined);
};

export const robotsRulesLoad = (
	origin: string,
	deps: TRobotsDeps,
): Effect.Effect<TRobotsRules> =>
	Effect.gen(function* () {
		const robotsUrl = new URL(ROBOTS_PATH, origin);
		const key = cacheKeyCreate(CACHE_NAMESPACE.ROBOTS, origin);
		const cached = yield* Effect.promise(() => cacheRead(deps.cache, key));

		if (cached !== null) {
			return rulesOf(robotsUrl.toString(), cached, deps.userAgent);
		}

		const body = yield* deps.download(robotsUrl).pipe(
			Effect.map(bodyOf),
			Effect.catch((): Effect.Effect<null> => Effect.succeed(null)),
		);

		return yield* match(body)
			.with(
				P.nullish,
				(): Effect.Effect<TRobotsRules> => Effect.succeed(UNAVAILABLE),
			)
			.otherwise(
				(found): Effect.Effect<TRobotsRules> =>
					Effect.promise(() =>
						cacheWrite(deps.cache, key, deps.policy.robotsTtlSeconds, found),
					).pipe(
						Effect.as(rulesOf(robotsUrl.toString(), found, deps.userAgent)),
					),
			);
	});
