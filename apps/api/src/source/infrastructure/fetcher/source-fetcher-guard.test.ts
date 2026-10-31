import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import {
	fakeTransport,
	fetchBudget,
	fetchError,
	fetcherDeps,
	ORIGIN,
	PAGE,
	ROBOTS_URL,
	USER_AGENT,
} from "#/source/infrastructure/fetcher/fetch-fakes.test-support.ts";
import { sourceFetcherMake } from "#/source/infrastructure/fetcher/source-fetcher.ts";

describe("source fetcher network guard", () => {
	it("rejects a host that resolves to a private address", async () => {
		const fake = fakeTransport({ [PAGE]: [{ status: 200 }] });
		const error = await fetchError(
			fetcherDeps(fake.transport, { resolveHost: async () => ["10.0.0.5"] }),
			PAGE,
		);

		expect(error.kind).toBe(RUN_ERROR_KIND.CONFIG);
		expect(error.message).toBe(SOURCE_MESSAGE.FETCH_HOST_PRIVATE);
		expect(fake.calls).toHaveLength(0);
	});

	it("rejects loopback and link-local IPv6 answers", async () => {
		const fake = fakeTransport({});
		const error = await fetchError(
			fetcherDeps(fake.transport, {
				resolveHost: async () => ["93.184.216.34", "fe80::1"],
			}),
			PAGE,
		);

		expect(error.message).toBe(SOURCE_MESSAGE.FETCH_HOST_PRIVATE);
		expect(fake.calls).toHaveLength(0);
	});

	it("rejects a host outside the allowlist", async () => {
		const fake = fakeTransport({});
		const error = await fetchError(
			fetcherDeps(fake.transport),
			"https://other.example.org/jobs",
		);

		expect(error.kind).toBe(RUN_ERROR_KIND.CONFIG);
		expect(error.message).toBe(SOURCE_MESSAGE.FETCH_HOST_NOT_ALLOWED);
		expect(fake.calls).toHaveLength(0);
	});

	it("rejects non http schemes", async () => {
		const fake = fakeTransport({});
		const error = await fetchError(
			fetcherDeps(fake.transport),
			"ftp://jobs.example.com/x",
		);

		expect(error.message).toBe(SOURCE_MESSAGE.FETCH_SCHEME);
	});
});

describe("source fetcher robots", () => {
	it("never requests a disallowed path", async () => {
		const fake = fakeTransport({
			[ROBOTS_URL]: [
				{ status: 200, body: ["User-agent: *\nDisallow: /private\n"] },
			],
		});
		const error = await fetchError(
			fetcherDeps(fake.transport),
			`${ORIGIN}/private/jobs`,
		);

		expect(error.kind).toBe(RUN_ERROR_KIND.ROBOTS);
		expect(fake.calls.map((call) => call.url)).toEqual([ROBOTS_URL]);
	});

	it("treats a robots server error as disallow for the run", async () => {
		const fake = fakeTransport({ [ROBOTS_URL]: [{ status: 500 }] });
		const error = await fetchError(fetcherDeps(fake.transport), PAGE);

		expect(error.kind).toBe(RUN_ERROR_KIND.ROBOTS);
		expect(fake.pageCalls()).toHaveLength(0);
	});

	it("caches robots and sends an honest user agent without cookies", async () => {
		const fake = fakeTransport({ [PAGE]: [{ status: 200, body: ["ok"] }] });
		const deps = fetcherDeps(fake.transport);
		const response = await Effect.runPromise(
			sourceFetcherMake(deps)
				.forRun(fetchBudget())
				.pipe(
					Effect.flatMap((run) =>
						run.fetch({
							url: PAGE,
							headers: {
								Cookie: "a=b",
								"User-Agent": "Mozilla",
								Accept: "text/html",
							},
						}),
					),
				),
		);
		const page = fake.pageCalls()[0];

		expect(response.body).toBe("ok");
		expect(page?.headers["user-agent"]).toBe(USER_AGENT);
		expect(page?.headers.cookie).toBeUndefined();
		expect(page?.headers.accept).toBe("text/html");
		expect(await deps.cache.get(`robots:${ORIGIN}`)).toBe("");
	});
});
