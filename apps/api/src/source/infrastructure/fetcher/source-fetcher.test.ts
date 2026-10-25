import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import {
	fakeTransport,
	fetchBudget,
	fetchError,
	fetcherDeps,
	fetchOnce,
	PAGE,
	ROBOTS_URL,
} from "#/source/infrastructure/fetcher/fetch-fakes.test-support.ts";
import type { THttpResponse } from "#/source/infrastructure/fetcher/http-transport.ts";
import { sourceFetcherMake } from "#/source/infrastructure/fetcher/source-fetcher.ts";

describe("source fetcher retries", () => {
	it("retries a 503 and returns the following 200", async () => {
		const fake = fakeTransport({
			[PAGE]: [{ status: 503 }, { status: 200, body: ["fine"] }],
		});
		const response = await fetchOnce(fetcherDeps(fake.transport), PAGE);

		expect(response.status).toBe(200);
		expect(fake.pageCalls()).toHaveLength(2);
	});

	it("fails a 403 as blocked without retrying", async () => {
		const fake = fakeTransport({ [PAGE]: [{ status: 403 }] });
		const error = await fetchError(fetcherDeps(fake.transport), PAGE);

		expect(error.kind).toBe(RUN_ERROR_KIND.BLOCKED);
		expect(fake.pageCalls()).toHaveLength(1);
	});

	it("gives up after three server errors", async () => {
		const fake = fakeTransport({ [PAGE]: [{ status: 502 }] });
		const error = await fetchError(fetcherDeps(fake.transport), PAGE);

		expect(error.kind).toBe(RUN_ERROR_KIND.HTTP);
		expect(fake.pageCalls()).toHaveLength(3);
	});

	it("fails other client errors as http without retrying", async () => {
		const fake = fakeTransport({ [PAGE]: [{ status: 404 }] });
		const error = await fetchError(fetcherDeps(fake.transport), PAGE);

		expect(error.kind).toBe(RUN_ERROR_KIND.HTTP);
		expect(error.status).toBe(404);
		expect(fake.pageCalls()).toHaveLength(1);
	});

	it("times out a hanging request per attempt", async () => {
		const calls: string[] = [];
		const deps = fetcherDeps(async (request) => {
			calls.push(request.url);
			if (request.url.endsWith("robots.txt")) {
				return { status: 404, headers: {}, body: null };
			}
			return new Promise<THttpResponse>((_resolve, reject) => {
				request.signal.addEventListener("abort", () =>
					reject(new Error("aborted")),
				);
			});
		});
		const error = await fetchError(deps, PAGE, fetchBudget({ timeoutMs: 30 }));

		expect(error.kind).toBe(RUN_ERROR_KIND.TIMEOUT);
		expect(calls.filter((url) => url === PAGE)).toHaveLength(3);
	});

	it("aborts a response beyond the size cap", async () => {
		const fake = fakeTransport({
			[PAGE]: [{ status: 200, body: ["0123456789", "0123456789"] }],
		});
		const deps = fetcherDeps(fake.transport);
		const error = await fetchError(
			{ ...deps, policy: { ...deps.policy, maxBytes: 15 } },
			PAGE,
		);

		expect(error.message).toBe(SOURCE_MESSAGE.FETCH_TOO_LARGE);
		expect(fake.pageCalls()).toHaveLength(1);
	});
});

describe("source fetcher pacing", () => {
	it("spaces requests of one run by the rate limit", async () => {
		const fake = fakeTransport({ [PAGE]: [{ status: 200 }] });
		const run = sourceFetcherMake(fetcherDeps(fake.transport)).forRun(
			fetchBudget({ rateLimitPerMinute: 600 }),
		);
		const usage = await Effect.runPromise(
			run.pipe(
				Effect.tap((found) => found.fetch({ url: PAGE })),
				Effect.tap((found) => found.fetch({ url: PAGE })),
				Effect.map((found) => found.usage()),
			),
		);
		const [first, second] = fake.pageCalls();

		expect(usage.requests).toBe(3);
		expect((second?.at ?? 0) - (first?.at ?? 0)).toBeGreaterThanOrEqual(80);
	});

	it("raises pacing to the robots crawl delay", async () => {
		const fake = fakeTransport({
			[ROBOTS_URL]: [
				{ status: 200, body: ["User-agent: *\nCrawl-delay: 0.2\n"] },
			],
			[PAGE]: [{ status: 200 }],
		});
		const run = sourceFetcherMake(fetcherDeps(fake.transport)).forRun(
			fetchBudget(),
		);
		await Effect.runPromise(
			run.pipe(
				Effect.tap((found) => found.fetch({ url: PAGE })),
				Effect.tap((found) => found.fetch({ url: PAGE })),
			),
		);
		const [first, second] = fake.pageCalls();

		expect((second?.at ?? 0) - (first?.at ?? 0)).toBeGreaterThanOrEqual(170);
	});
});
