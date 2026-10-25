import { Context, type Effect } from "effect";
import type { TAdapterContext } from "#/source/domain/source-adapter.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TFetchBudget = {
	sourceId: string;
	allowedHosts: readonly string[];
	rateLimitPerMinute: number;
	timeoutMs: number;
};

export type TFetchUsage = {
	requests: number;
	bytes: number;
};

export type TRunFetch = {
	fetch: TAdapterContext["fetch"];
	usage: () => TFetchUsage;
};

export type TSourceFetcher = {
	forRun: (budget: TFetchBudget) => Effect.Effect<TRunFetch>;
};

export type TSourceFetcherId = TServiceId<typeof REPO_TAG.SOURCE_FETCHER>;

export const SourceFetcher = Context.Service<TSourceFetcherId, TSourceFetcher>(
	REPO_TAG.SOURCE_FETCHER,
);
