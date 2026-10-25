import { Effect, Layer } from "effect";
import { CacheService } from "#/platform/cache/redis.ts";
import { env } from "#/platform/config/env.ts";
import { SourceFetcher } from "#/source/domain/source-fetcher.ts";
import {
	FETCH_POLICY,
	userAgentOf,
} from "#/source/infrastructure/fetcher/fetch-policy.ts";
import { hostResolveDns } from "#/source/infrastructure/fetcher/host-guard.ts";
import { httpTransportFetch } from "#/source/infrastructure/fetcher/http-transport.ts";
import { sourceFetcherMake } from "#/source/infrastructure/fetcher/source-fetcher.ts";

export const sourceFetcherLayer = Layer.effect(
	SourceFetcher,
	Effect.gen(function* () {
		const { client } = yield* CacheService;

		return SourceFetcher.of(
			sourceFetcherMake({
				transport: httpTransportFetch,
				resolveHost: hostResolveDns,
				cache: client,
				userAgent: userAgentOf(
					env.COLLECTOR_USER_AGENT,
					env.COLLECTOR_CONTACT_URL,
				),
				allowPrivateHosts: env.COLLECTOR_ALLOW_PRIVATE_HOSTS,
				policy: FETCH_POLICY,
			}),
		);
	}),
);
