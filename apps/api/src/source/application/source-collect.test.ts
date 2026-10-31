import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_STATUS } from "@app/schemas";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import {
	collectRun as collect,
	fakeWorld,
} from "#/source/application/source-fakes.test-support.ts";
import {
	adapterOf,
	adapterOutput as output,
	draft,
	RUN_ID,
	SOURCE_ID,
	sourceRow,
} from "#/source/application/source-fixtures.test-support.ts";

describe("sourceCollect", () => {
	it("ingests valid drafts, records counts and publishes match chunks", async () => {
		const world = fakeWorld();
		const ids = Array.from({ length: 150 }, (_value, index) => `opp-${index}`);
		world.outcome = {
			created: 2,
			updated: 1,
			unchanged: 0,
			createdIds: [],
			matchableIds: ids,
		};
		world.adapters.set(
			SOURCE_ID,
			adapterOf((context) =>
				Effect.succeed(
					output({
						pages: 2,
						drafts: [
							draft({ sourceOpportunityId: "a" }),
							draft({
								sourceOpportunityId: "b",
								canonicalUrl: "https://jobs.example.com/b",
							}),
							draft({
								sourceOpportunityId: context.isKnown("known-1") ? "c" : "x",
							}),
						],
					}),
				),
			),
		);
		world.sources.set(SOURCE_ID, sourceRow({ consecutiveFailures: 2 }));

		const result = await collect(world);
		const run = world.runs.get(RUN_ID);
		const source = world.sources.get(SOURCE_ID);

		expect(result.status).toBe(RUN_STATUS.SUCCEEDED);
		expect(world.ingested[0]?.map((item) => item.sourceOpportunityId)).toEqual([
			"a",
			"b",
			"c",
		]);
		expect(run).toMatchObject({
			itemsSeen: 3,
			itemsCreated: 2,
			itemsUpdated: 1,
			pagesFetched: 2,
			requestsMade: 4,
		});
		expect(source).toMatchObject({ consecutiveFailures: 0, lastError: null });
		expect(source?.nextRunAt).not.toBeNull();
		expect(world.published).toEqual([
			{
				name: QUEUE_NAME.OPPORTUNITY_MATCH,
				payload: { opportunityIds: ids.slice(0, 100), batchKey: `${RUN_ID}:0` },
			},
			{
				name: QUEUE_NAME.OPPORTUNITY_MATCH,
				payload: { opportunityIds: ids.slice(100), batchKey: `${RUN_ID}:1` },
			},
		]);
	});

	it("marks the run partial when drafts are invalid or capped", async () => {
		const world = fakeWorld();
		world.sources.set(SOURCE_ID, sourceRow({ maxRecords: 1 }));
		world.adapters.set(
			SOURCE_ID,
			adapterOf(() =>
				Effect.succeed(
					output({
						invalid: 1,
						drafts: [
							draft({ sourceOpportunityId: "a" }),
							draft({ sourceOpportunityId: "a" }),
							draft({ sourceOpportunityId: "b" }),
							draft({ sourceOpportunityId: "bad", canonicalUrl: "ftp://x" }),
						],
					}),
				),
			),
		);

		const result = await collect(world);

		expect(result.status).toBe(RUN_STATUS.PARTIAL);
		expect(world.ingested[0]).toHaveLength(1);
		expect(world.runs.get(RUN_ID)?.itemsInvalid).toBe(2);
		expect(world.runs.get(RUN_ID)?.errorMessage).toContain(
			SOURCE_MESSAGE.RUN_RECORDS_CAPPED,
		);
	});
});
