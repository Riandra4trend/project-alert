import type { TRunStatus } from "@app/schemas";
import { Context, type Effect } from "effect";
import type { source } from "#/platform/db/tables/source.ts";
import type { TSourceCatalogEntry } from "#/source/domain/source-adapter.ts";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TSourceRow = typeof source.$inferSelect;

export type TSourcePatch = Partial<
	Pick<
		TSourceRow,
		| "enabled"
		| "status"
		| "intervalMinutes"
		| "maxPages"
		| "maxRecords"
		| "concurrency"
		| "rateLimitPerMinute"
		| "timeoutMs"
		| "failureThreshold"
		| "consecutiveFailures"
		| "lastRunAt"
		| "lastSuccessAt"
		| "lastError"
		| "nextRunAt"
	>
>;

export type TSourceStats = {
	recentStatuses: readonly TRunStatus[];
	opportunityCount: number;
};

export type TSourceWithStats = {
	source: TSourceRow;
	stats: TSourceStats;
};

export type TSourceRepo = {
	listWithStats: (
		since: Date,
	) => Effect.Effect<readonly TSourceWithStats[], EDatabase>;
	findWithStats: (
		id: string,
		since: Date,
	) => Effect.Effect<TSourceWithStats | null, EDatabase>;
	findById: (id: string) => Effect.Effect<TSourceRow | null, EDatabase>;
	listPublic: () => Effect.Effect<readonly TSourceRow[], EDatabase>;
	due: (now: Date) => Effect.Effect<readonly TSourceRow[], EDatabase>;
	patch: (
		id: string,
		patch: TSourcePatch,
	) => Effect.Effect<TSourceRow | null, EDatabase>;
	catalogUpsert: (
		entries: readonly TSourceCatalogEntry[],
	) => Effect.Effect<number, EDatabase>;
	knownOpportunityIds: (
		sourceId: string,
	) => Effect.Effect<ReadonlySet<string>, EDatabase>;
};

export type TSourceRepoId = TServiceId<typeof REPO_TAG.SOURCE>;

export const SourceRepo = Context.Service<TSourceRepoId, TSourceRepo>(
	REPO_TAG.SOURCE,
);
