import { A } from "@mobily/ts-belt";
import { readFileSync } from "node:fs";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Effect } from "effect";
import type {
	TAdapterContext,
	TAdapterOutput,
	TFetchRequest,
	TFetchResponse,
	TSourceAdapter,
	TSourceRuntimeConfig,
} from "#/source/domain/source-adapter.ts";
import { EFetch } from "#/source/domain/source-errors.ts";

export const TEST_NOW = new Date("2026-10-25T06:00:00Z");
const FIXTURE_DIR = "./__fixtures__/";
const UTF8 = "utf8";
const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;
const NOT_FOUND_MESSAGE = "not found";

export type TFakeRun = {
	context: TAdapterContext;
	requests: TFetchRequest[];
};

export const fixture = (name: string): string =>
	readFileSync(new URL(FIXTURE_DIR + name, import.meta.url), UTF8);

export const testConfig = (
	overrides: Partial<TSourceRuntimeConfig>,
): TSourceRuntimeConfig => ({
	sourceId: "test-source",
	maxPages: 5,
	maxRecords: 100,
	concurrency: 1,
	settings: {},
	credential: null,
	...overrides,
});

export const fakeRun = (
	routes: Readonly<Record<string, string>>,
	config: Partial<TSourceRuntimeConfig>,
	known: ReadonlySet<string> = new Set(),
): TFakeRun => {
	const requests: TFetchRequest[] = [];
	const context: TAdapterContext = {
		config: testConfig(config),
		now: TEST_NOW,
		isKnown: (id: string): boolean => known.has(id),
		fetch: (request: TFetchRequest): Effect.Effect<TFetchResponse, EFetch> => {
			requests.push(request);
			const body = routes[request.url];
			return body === undefined
				? Effect.fail(
						new EFetch({
							kind: RUN_ERROR_KIND.HTTP,
							url: request.url,
							status: HTTP_NOT_FOUND,
							message: NOT_FOUND_MESSAGE,
						}),
					)
				: Effect.succeed({
						status: HTTP_OK,
						url: request.url,
						headers: {},
						body,
					});
		},
	};
	return { context, requests };
};

export const runAdapter = (
	adapter: TSourceAdapter,
	run: TFakeRun,
): Promise<TAdapterOutput> => Effect.runPromise(adapter.collect(run.context));

export const requestedUrls = (
	requests: readonly TFetchRequest[],
): readonly string[] => A.map(requests, (request): string => request.url);
