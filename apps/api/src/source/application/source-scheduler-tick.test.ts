import { RUN_TRIGGER, SOURCE_STATUS } from "@app/schemas";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import {
	fakeLayer,
	fakeWorld,
	type TFakeWorld,
} from "#/source/application/source-fakes.test-support.ts";
import {
	NOW,
	sourceRow,
} from "#/source/application/source-fixtures.test-support.ts";
import {
	sourceSchedulerTick,
	type TSchedulerTickReport,
} from "#/source/application/source-scheduler-tick.ts";

const tick = (world: TFakeWorld): Promise<TSchedulerTickReport> =>
	Effect.runPromise(
		sourceSchedulerTick(NOW).pipe(Effect.provide(fakeLayer(world))),
	);

describe("sourceSchedulerTick", () => {
	it("schedules due sources, moves nextRunAt and publishes collect jobs", async () => {
		const world = fakeWorld();
		world.runs.clear();
		world.sources.set(
			"later",
			sourceRow({ id: "later", nextRunAt: new Date(NOW.getTime() + 60_000) }),
		);
		world.sources.set(
			"paused",
			sourceRow({ id: "paused", status: SOURCE_STATUS.PAUSED }),
		);
		world.sources.set("off", sourceRow({ id: "off", enabled: false }));

		const report = await tick(world);
		const run = [...world.runs.values()][0];

		expect(report.reaped).toBe(1);
		expect(report.scheduled).toEqual(["example"]);
		expect(run?.trigger).toBe(RUN_TRIGGER.SCHEDULE);
		expect(world.published).toEqual([
			{
				name: QUEUE_NAME.SOURCE_COLLECT,
				payload: { runId: run?.id, sourceId: "example" },
			},
		]);
		expect(
			(world.sources.get("example")?.nextRunAt?.getTime() ?? 0) - NOW.getTime(),
		).toBeGreaterThanOrEqual(54 * 60_000);
	});

	it("skips a source whose lock is already held", async () => {
		const world = fakeWorld();
		world.runs.clear();
		await world.cache.setIfAbsent("source-lock:example", 60, "other");

		const report = await tick(world);

		expect(report.scheduled).toEqual([]);
		expect(world.published).toEqual([]);
		expect(world.runs.size).toBe(0);
	});
});
