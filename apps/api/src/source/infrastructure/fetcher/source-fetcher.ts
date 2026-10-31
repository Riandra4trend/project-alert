import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Clock, Effect, Random } from "effect";
import { match } from "ts-pattern";
import type {
	TFetchRequest,
	TFetchResponse,
} from "#/source/domain/source-adapter.ts";
import { EFetch } from "#/source/domain/source-errors.ts";
import type {
	TFetchBudget,
	TRunFetch,
	TSourceFetcher,
} from "#/source/domain/source-fetcher.ts";
import { urlParse } from "#/source/domain/web-url.ts";
import {
	DECISION,
	decideFailure,
	decideResponse,
	type TAttemptDecision,
} from "#/source/infrastructure/fetcher/fetch-decision.ts";
import {
	pacingIntervalMs,
	requestHeaders,
} from "#/source/infrastructure/fetcher/fetch-policy.ts";
import {
	type TFetchGuardDeps,
	urlGuardCreate,
} from "#/source/infrastructure/fetcher/fetch-guard.ts";
import {
	httpExchange,
	type TExchangeResult,
	type TUsageCounter,
} from "#/source/infrastructure/fetcher/http-exchange.ts";
import type { THttpTransport } from "#/source/infrastructure/fetcher/http-transport.ts";

export type TSourceFetcherDeps = TFetchGuardDeps & {
	transport: THttpTransport;
};

type TAttemptFlags = {
	attempt: number;
	retryAfterUsed: boolean;
};

const FIRST_ATTEMPT: TAttemptFlags = { attempt: 1, retryAfterUsed: false };

const runFetchCreate = (
	budget: TFetchBudget,
	deps: TSourceFetcherDeps,
): TRunFetch => {
	const usage: TUsageCounter = { requests: 0, bytes: 0 };
	const pacing = {
		intervalMs: pacingIntervalMs(budget.rateLimitPerMinute, null),
		nextSlotMs: 0,
	};

	const pace = (): Effect.Effect<void> =>
		Effect.flatMap(Clock.currentTimeMillis, (nowMs): Effect.Effect<void> => {
			const slot = Math.max(nowMs, pacing.nextSlotMs);
			pacing.nextSlotMs = slot + pacing.intervalMs;
			return Effect.sleep(slot - nowMs);
		});

	const exchange = (
		url: URL,
		headers: Readonly<Record<string, string>>,
		guard: (target: URL) => Effect.Effect<void, EFetch>,
	): Effect.Effect<TExchangeResult, EFetch> =>
		pace().pipe(
			Effect.andThen(
				httpExchange(
					{ url, headers, maxBytes: deps.policy.maxBytes, guard },
					{ transport: deps.transport, policy: deps.policy, usage },
				),
			),
			Effect.timeoutOrElse({
				duration: budget.timeoutMs,
				orElse: () =>
					Effect.fail(
						new EFetch({
							kind: RUN_ERROR_KIND.TIMEOUT,
							url: url.toString(),
							status: null,
							message: SOURCE_MESSAGE.FETCH_TIMEOUT,
						}),
					),
			}),
		);

	const guard = urlGuardCreate(budget, deps, exchange, (crawlDelaySeconds) => {
		pacing.intervalMs = Math.max(
			pacing.intervalMs,
			pacingIntervalMs(budget.rateLimitPerMinute, crawlDelaySeconds),
		);
	});

	const attempt = (
		url: URL,
		headers: Readonly<Record<string, string>>,
		flags: TAttemptFlags,
	): Effect.Effect<TFetchResponse, EFetch> =>
		Effect.gen(function* () {
			const random = yield* Random.next;
			const nowMs = yield* Clock.currentTimeMillis;
			const state = { ...flags, random, nowMs, policy: deps.policy };
			const decision = yield* exchange(url, headers, guard).pipe(
				Effect.match({
					onFailure: (error): TAttemptDecision => decideFailure(error, state),
					onSuccess: (result): TAttemptDecision =>
						decideResponse(result, state),
				}),
			);

			return yield* match(decision)
				.with(
					{ _tag: DECISION.DONE },
					(found): Effect.Effect<TFetchResponse, EFetch> =>
						Effect.succeed({
							status: found.result.status,
							url: found.result.url,
							headers: found.result.headers,
							body: found.result.body,
						}),
				)
				.with(
					{ _tag: DECISION.FAIL },
					(found): Effect.Effect<TFetchResponse, EFetch> =>
						Effect.fail(found.error),
				)
				.with(
					{ _tag: DECISION.RETRY },
					(found): Effect.Effect<TFetchResponse, EFetch> =>
						Effect.sleep(found.delayMs).pipe(
							Effect.andThen(
								attempt(url, headers, {
									attempt: found.retryAfter ? flags.attempt : flags.attempt + 1,
									retryAfterUsed: flags.retryAfterUsed || found.retryAfter,
								}),
							),
						),
				)
				.exhaustive();
		});

	const fetch = (
		request: TFetchRequest,
	): Effect.Effect<TFetchResponse, EFetch> =>
		Effect.gen(function* () {
			const url = urlParse(request.url);

			if (url === null) {
				return yield* new EFetch({
					kind: RUN_ERROR_KIND.CONFIG,
					url: request.url,
					status: null,
					message: SOURCE_MESSAGE.FETCH_URL_INVALID,
				});
			}

			yield* guard(url);
			const headers = requestHeaders(request.headers, deps.userAgent);
			return yield* attempt(url, headers, FIRST_ATTEMPT);
		});

	return {
		fetch,
		usage: () => ({ requests: usage.requests, bytes: usage.bytes }),
	};
};

export const sourceFetcherMake = (
	deps: TSourceFetcherDeps,
): TSourceFetcher => ({
	forRun: (budget) => Effect.sync(() => runFetchCreate(budget, deps)),
});
