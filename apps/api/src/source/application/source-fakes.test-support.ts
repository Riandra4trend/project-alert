import { cacheCreate } from "@app/cache";
import { cacheClientFake, type TCacheClientFake } from "@app/cache/testing";
import { RUN_STATUS, SOURCE_STATUS } from "@app/schemas";
import { Effect, Layer } from "effect";
import {
	OpportunityIngest,
	type TIngestOutcome,
	type TOpportunityDraft,
} from "#/opportunity/index.ts";
import { CacheService } from "#/platform/cache/redis.ts";
import { JobQueueService } from "#/platform/queue/job-queue.ts";
import {
	sourceCollect,
	type TSourceCollectOutcome,
} from "#/source/application/source-collect.ts";
import { SourceRepo, type TSourceRow } from "#/source/domain/source.ts";
import {
	RUN_ID,
	runRow,
	SOURCE_ID,
	sourceRow,
} from "#/source/application/source-fixtures.test-support.ts";
import type { TSourceAdapter } from "#/source/domain/source-adapter.ts";
import { SourceAdapterRegistry } from "#/source/domain/source-adapter-registry.ts";
import { SourceFetcher } from "#/source/domain/source-fetcher.ts";
import {
	SourceRunRepo,
	type TSourceRunRow,
} from "#/source/domain/source-run.ts";

export type TFakeWorld = {
	sources: Map<string, TSourceRow>;
	runs: Map<string, TSourceRunRow>;
	published: { name: string; payload: unknown }[];
	ingested: TOpportunityDraft[][];
	cache: TCacheClientFake;
	credentials: Map<string, string>;
	adapters: Map<string, TSourceAdapter>;
	outcome: TIngestOutcome;
};

export const fakeWorld = (): TFakeWorld => ({
	sources: new Map([[SOURCE_ID, sourceRow()]]),
	runs: new Map([[RUN_ID, runRow()]]),
	published: [],
	ingested: [],
	cache: cacheClientFake(),
	credentials: new Map(),
	adapters: new Map(),
	outcome: {
		created: 0,
		updated: 0,
		unchanged: 0,
		createdIds: [],
		matchableIds: [],
	},
});

const unused = (): never => {
	throw new Error("unused in test");
};

export const fakeLayer = (world: TFakeWorld) =>
	Layer.mergeAll(
		Layer.succeed(
			SourceRepo,
			SourceRepo.of({
				listWithStats: unused,
				findWithStats: unused,
				listPublic: unused,
				findById: (id) => Effect.succeed(world.sources.get(id) ?? null),
				due: (now) =>
					Effect.succeed(
						[...world.sources.values()].filter(
							(row) =>
								row.enabled &&
								row.status === SOURCE_STATUS.ACTIVE &&
								(row.nextRunAt === null || row.nextRunAt <= now),
						),
					),
				patch: (id, changes) =>
					Effect.sync(() => {
						const found = world.sources.get(id);
						if (found === undefined) return null;
						const next = { ...found, ...changes };
						world.sources.set(id, next);
						return next;
					}),
				catalogUpsert: unused,
				knownOpportunityIds: () => Effect.succeed(new Set(["known-1"])),
			}),
		),
		Layer.succeed(
			SourceRunRepo,
			SourceRunRepo.of({
				create: (input) =>
					Effect.sync(() => {
						const row = runRow({ ...input, id: `run-${world.runs.size + 1}` });
						world.runs.set(row.id, row);
						return row;
					}),
				findById: (id) => Effect.succeed(world.runs.get(id) ?? null),
				start: (id, startedAt) =>
					Effect.sync(() => {
						const found = world.runs.get(id);
						if (found?.status !== RUN_STATUS.QUEUED) return null;
						const next = { ...found, status: RUN_STATUS.RUNNING, startedAt };
						world.runs.set(id, next);
						return next;
					}),
				finish: (id, input) =>
					Effect.sync(() => {
						const found = world.runs.get(id);
						if (found === undefined) return null;
						const next = { ...found, ...input };
						world.runs.set(id, next);
						return next;
					}),
				list: unused,
				reapStale: () => Effect.succeed(1),
			}),
		),
		Layer.succeed(
			SourceAdapterRegistry,
			SourceAdapterRegistry.of({
				adapterOf: (key) => world.adapters.get(key) ?? null,
				credentialOf: (key) => world.credentials.get(key) ?? null,
				catalog: [],
			}),
		),
		Layer.succeed(
			SourceFetcher,
			SourceFetcher.of({
				forRun: () =>
					Effect.succeed({
						fetch: unused,
						usage: () => ({ requests: 4, bytes: 2_048 }),
					}),
			}),
		),
		Layer.succeed(
			OpportunityIngest,
			OpportunityIngest.of({
				upsertBatch: (drafts) =>
					Effect.sync(() => {
						world.ingested.push([...drafts]);
						return world.outcome;
					}),
				knownSourceIds: unused,
			}),
		),
		Layer.succeed(
			JobQueueService,
			JobQueueService.of({
				publish: (name, payload) =>
					Effect.sync(() => {
						world.published.push({ name, payload });
					}),
			}),
		),
		Layer.succeed(
			CacheService,
			CacheService.of({
				client: world.cache,
				cache: cacheCreate(world.cache),
			}),
		),
	);

export const collectRun = (world: TFakeWorld): Promise<TSourceCollectOutcome> =>
	Effect.runPromise(
		sourceCollect({ runId: RUN_ID, sourceId: SOURCE_ID }).pipe(
			Effect.provide(fakeLayer(world)),
		),
	);
