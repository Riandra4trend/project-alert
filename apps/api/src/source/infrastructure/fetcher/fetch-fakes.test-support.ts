import { cacheClientFake } from "@app/cache/testing";
import { Effect } from "effect";
import type { TFetchResponse } from "#/source/domain/source-adapter.ts";
import type { EFetch } from "#/source/domain/source-errors.ts";
import type { TFetchBudget } from "#/source/domain/source-fetcher.ts";
import { FETCH_POLICY } from "#/source/infrastructure/fetcher/fetch-policy.ts";
import type {
	THttpRequest,
	THttpResponse,
	THttpTransport,
} from "#/source/infrastructure/fetcher/http-transport.ts";
import {
	sourceFetcherMake,
	type TSourceFetcherDeps,
} from "#/source/infrastructure/fetcher/source-fetcher.ts";

export const HOST = "jobs.example.com";
export const ORIGIN = `https://${HOST}`;
export const ROBOTS_URL = `${ORIGIN}/robots.txt`;
export const PUBLIC_ADDRESS = "93.184.216.34";
export const USER_AGENT = "TestBot/1.0 (+https://example.test/bot)";
export const PAGE = `${ORIGIN}/jobs`;

export type TFakeReply = {
	status: number;
	body?: readonly string[];
	headers?: Readonly<Record<string, string>>;
};

export type TTransportCall = THttpRequest & { at: number };

export type TFakeTransport = {
	transport: THttpTransport;
	calls: TTransportCall[];
	pageCalls: () => readonly TTransportCall[];
};

const chunksOf = async function* (
	parts: readonly string[],
): AsyncGenerator<Uint8Array> {
	for (const part of parts) {
		yield new TextEncoder().encode(part);
	}
};

export const reply = (input: TFakeReply): THttpResponse => ({
	status: input.status,
	headers: input.headers ?? {},
	body: chunksOf(input.body ?? []),
});

export const fakeTransport = (
	routes: Readonly<Record<string, readonly TFakeReply[]>>,
): TFakeTransport => {
	const calls: TTransportCall[] = [];
	const served = new Map<string, number>();

	const transport: THttpTransport = async (request) => {
		calls.push({ ...request, at: Date.now() });
		const replies = routes[request.url] ?? [{ status: 404 }];
		const index = served.get(request.url) ?? 0;
		served.set(request.url, index + 1);
		return reply(
			replies[Math.min(index, replies.length - 1)] ?? { status: 404 },
		);
	};

	return {
		transport,
		calls,
		pageCalls: () => calls.filter((call) => call.url !== ROBOTS_URL),
	};
};

export const fetcherDeps = (
	transport: THttpTransport,
	overrides: Partial<TSourceFetcherDeps> = {},
): TSourceFetcherDeps => ({
	transport,
	resolveHost: async () => [PUBLIC_ADDRESS],
	cache: cacheClientFake(),
	userAgent: USER_AGENT,
	allowPrivateHosts: false,
	policy: { ...FETCH_POLICY, backoffBaseMs: 1, backoffCapMs: 5 },
	...overrides,
});

export const fetchBudget = (
	overrides: Partial<TFetchBudget> = {},
): TFetchBudget => ({
	sourceId: "example",
	allowedHosts: [HOST],
	rateLimitPerMinute: 60_000,
	timeoutMs: 500,
	...overrides,
});

export const fetchOnce = (
	deps: TSourceFetcherDeps,
	url: string,
	budget: TFetchBudget = fetchBudget(),
): Promise<TFetchResponse> =>
	Effect.runPromise(
		sourceFetcherMake(deps)
			.forRun(budget)
			.pipe(Effect.flatMap((run) => run.fetch({ url }))),
	);

export const fetchError = (
	deps: TSourceFetcherDeps,
	url: string,
	budget: TFetchBudget = fetchBudget(),
): Promise<EFetch> =>
	Effect.runPromise(
		Effect.flip(
			sourceFetcherMake(deps)
				.forRun(budget)
				.pipe(Effect.flatMap((run) => run.fetch({ url }))),
		),
	);
