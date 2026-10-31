import type { TCacheClient } from "@app/cache";
import { SOURCE_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Effect } from "effect";
import { match, P } from "ts-pattern";
import { EFetch } from "#/source/domain/source-errors.ts";
import type { TFetchBudget } from "#/source/domain/source-fetcher.ts";
import { isHttpProtocol } from "#/source/domain/web-url.ts";
import {
	requestHeaders,
	type TFetchPolicy,
} from "#/source/infrastructure/fetcher/fetch-policy.ts";
import {
	addressIsBlocked,
	hostIsAllowed,
	hostnameBare,
	type THostResolver,
} from "#/source/infrastructure/fetcher/host-guard.ts";
import type { TExchangeResult } from "#/source/infrastructure/fetcher/http-exchange.ts";
import {
	robotsRulesLoad,
	type TRobotsRules,
} from "#/source/infrastructure/fetcher/robots-policy.ts";

export type TFetchGuardDeps = {
	resolveHost: THostResolver;
	cache: TCacheClient;
	userAgent: string;
	allowPrivateHosts: boolean;
	policy: TFetchPolicy;
};

export type TGuardedExchange = (
	url: URL,
	headers: Readonly<Record<string, string>>,
	guard: (target: URL) => Effect.Effect<void, EFetch>,
) => Effect.Effect<TExchangeResult, EFetch>;

export type TUrlGuard = (url: URL) => Effect.Effect<void, EFetch>;

const refused = (url: URL, kind: EFetch["kind"], message: string): EFetch =>
	new EFetch({ kind, url: url.toString(), status: null, message });

export const urlGuardCreate = (
	budget: TFetchBudget,
	deps: TFetchGuardDeps,
	exchange: TGuardedExchange,
	onCrawlDelay: (crawlDelaySeconds: number | null) => void,
): TUrlGuard => {
	const robots = new Map<string, TRobotsRules>();

	const addressesCheck = (url: URL): Effect.Effect<void, EFetch> =>
		Effect.tryPromise({
			try: () => deps.resolveHost(hostnameBare(url.hostname)),
			catch: (): EFetch =>
				refused(
					url,
					RUN_ERROR_KIND.NETWORK,
					SOURCE_MESSAGE.FETCH_HOST_UNRESOLVED,
				),
		}).pipe(
			Effect.flatMap(
				(addresses): Effect.Effect<void, EFetch> =>
					A.isEmpty(addresses) || A.some(addresses, addressIsBlocked)
						? Effect.fail(
								refused(
									url,
									RUN_ERROR_KIND.CONFIG,
									SOURCE_MESSAGE.FETCH_HOST_PRIVATE,
								),
							)
						: Effect.void,
			),
		);

	const networkGuard: TUrlGuard = (url) =>
		Effect.gen(function* () {
			if (!isHttpProtocol(url.protocol)) {
				return yield* refused(
					url,
					RUN_ERROR_KIND.CONFIG,
					SOURCE_MESSAGE.FETCH_SCHEME,
				);
			}

			if (!hostIsAllowed(url.hostname, budget.allowedHosts)) {
				return yield* refused(
					url,
					RUN_ERROR_KIND.CONFIG,
					SOURCE_MESSAGE.FETCH_HOST_NOT_ALLOWED,
				);
			}

			if (!deps.allowPrivateHosts) {
				yield* addressesCheck(url);
			}
		});

	const robotsFor = (origin: string): Effect.Effect<TRobotsRules> =>
		match(robots.get(origin))
			.with(
				P.nullish,
				(): Effect.Effect<TRobotsRules> =>
					robotsRulesLoad(origin, {
						cache: deps.cache,
						userAgent: deps.userAgent,
						policy: deps.policy,
						download: (robotsUrl) =>
							exchange(
								robotsUrl,
								requestHeaders(undefined, deps.userAgent),
								networkGuard,
							),
					}).pipe(
						Effect.tap((rules) =>
							Effect.sync((): void => {
								robots.set(origin, rules);
								onCrawlDelay(rules.crawlDelaySeconds);
							}),
						),
					),
			)
			.otherwise((found): Effect.Effect<TRobotsRules> => Effect.succeed(found));

	return (url) =>
		Effect.gen(function* () {
			yield* networkGuard(url);
			const rules = yield* robotsFor(url.origin);

			if (rules.unavailable) {
				return yield* refused(
					url,
					RUN_ERROR_KIND.ROBOTS,
					SOURCE_MESSAGE.FETCH_ROBOTS_UNAVAILABLE,
				);
			}

			if (!rules.allows(url.toString())) {
				return yield* refused(
					url,
					RUN_ERROR_KIND.ROBOTS,
					SOURCE_MESSAGE.FETCH_ROBOTS_DISALLOWED,
				);
			}
		});
};
