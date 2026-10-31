import {
	createServer,
	type IncomingMessage,
	type Server,
	type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Effect } from "effect";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
	fetchBudget,
	fetcherDeps,
} from "#/source/infrastructure/fetcher/fetch-fakes.test-support.ts";
import { httpTransportFetch } from "#/source/infrastructure/fetcher/http-transport.ts";
import { sourceFetcherMake } from "#/source/infrastructure/fetcher/source-fetcher.ts";

const LOCAL_HOST = "127.0.0.1";
const BIG_BODY = "x".repeat(4_096);

const handle = (request: IncomingMessage, response: ServerResponse): void => {
	const routes: Record<string, () => void> = {
		"/robots.txt": () => {
			response.writeHead(404).end();
		},
		"/ok": () => {
			response
				.writeHead(200, { "content-type": "text/plain" })
				.end(request.headers["user-agent"]);
		},
		"/moved": () => {
			response.writeHead(302, { location: "/ok" }).end();
		},
		"/big": () => {
			response.writeHead(200).end(BIG_BODY);
		},
	};
	(routes[request.url ?? ""] ?? (() => response.writeHead(404).end()))();
};

describe("source fetcher over a local http server", () => {
	const state: { server: Server | null; origin: string } = {
		server: null,
		origin: "",
	};

	beforeAll(async () => {
		const server = createServer(handle);
		await new Promise<void>((resolve) => {
			server.listen(0, LOCAL_HOST, () => resolve());
		});
		state.server = server;
		state.origin = `http://${LOCAL_HOST}:${(server.address() as AddressInfo).port}`;
	});

	afterAll(() => {
		state.server?.close();
	});

	const deps = () =>
		fetcherDeps(httpTransportFetch, { allowPrivateHosts: true });
	const budget = () => fetchBudget({ allowedHosts: [LOCAL_HOST] });

	it("follows a redirect and sends the collector user agent", async () => {
		const response = await Effect.runPromise(
			sourceFetcherMake(deps())
				.forRun(budget())
				.pipe(
					Effect.flatMap((run) => run.fetch({ url: `${state.origin}/moved` })),
				),
		);

		expect(response.status).toBe(200);
		expect(response.url).toBe(`${state.origin}/ok`);
		expect(response.body).toContain("TestBot/1.0");
	});

	it("stops streaming beyond the size cap", async () => {
		const base = deps();
		const error = await Effect.runPromise(
			Effect.flip(
				sourceFetcherMake({
					...base,
					policy: { ...base.policy, maxBytes: 1_024 },
				})
					.forRun(budget())
					.pipe(
						Effect.flatMap((run) => run.fetch({ url: `${state.origin}/big` })),
					),
			),
		);

		expect(error.kind).toBe(RUN_ERROR_KIND.HTTP);
	});

	it("refuses the loopback host when private hosts are not allowed", async () => {
		const error = await Effect.runPromise(
			Effect.flip(
				sourceFetcherMake(
					fetcherDeps(httpTransportFetch, {
						resolveHost: async (hostname) => [hostname],
					}),
				)
					.forRun(budget())
					.pipe(
						Effect.flatMap((run) => run.fetch({ url: `${state.origin}/ok` })),
					),
			),
		);

		expect(error.kind).toBe(RUN_ERROR_KIND.CONFIG);
	});
});
