import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_ERROR_KIND, RUN_STATUS, SOURCE_STATUS } from "@app/schemas";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import {
	collectRun as collect,
	fakeWorld,
} from "#/source/application/source-fakes.test-support.ts";
import {
	adapterOf,
	adapterOutput as output,
	RUN_ID,
	runRow,
	SOURCE_ID,
	sourceRow,
} from "#/source/application/source-fixtures.test-support.ts";
import {
	CREDENTIAL_REQUIREMENT,
	SOURCE_CREDENTIAL,
} from "#/source/domain/source-adapter.ts";
import { EFetch } from "#/source/domain/source-errors.ts";

const blockedError = new EFetch({
	kind: RUN_ERROR_KIND.BLOCKED,
	url: "https://jobs.example.com/x",
	status: 403,
	message: SOURCE_MESSAGE.FETCH_FORBIDDEN,
});

describe("sourceCollect failures", () => {
	it("fails the run, counts the failure and backs off without throwing", async () => {
		const world = fakeWorld();
		world.adapters.set(
			SOURCE_ID,
			adapterOf(() => Effect.fail(blockedError)),
		);

		const result = await collect(world);
		const source = world.sources.get(SOURCE_ID);

		expect(result.status).toBe(RUN_STATUS.BLOCKED);
		expect(world.runs.get(RUN_ID)?.errorKind).toBe(RUN_ERROR_KIND.BLOCKED);
		expect(source?.consecutiveFailures).toBe(1);
		expect(source?.status).toBe(SOURCE_STATUS.ACTIVE);
		expect((source?.nextRunAt?.getTime() ?? 0) - Date.now()).toBeGreaterThan(
			100 * 60_000,
		);
		expect(world.published).toEqual([]);
	});

	it("auto pauses at the failure threshold", async () => {
		const world = fakeWorld();
		world.sources.set(
			SOURCE_ID,
			sourceRow({ consecutiveFailures: 2, failureThreshold: 3 }),
		);
		world.adapters.set(
			SOURCE_ID,
			adapterOf(() => Effect.die(new Error("boom"))),
		);

		const result = await collect(world);

		expect(result.status).toBe(RUN_STATUS.FAILED);
		expect(world.runs.get(RUN_ID)?.errorKind).toBe(RUN_ERROR_KIND.INTERNAL);
		expect(world.sources.get(SOURCE_ID)).toMatchObject({
			consecutiveFailures: 3,
			status: SOURCE_STATUS.PAUSED,
		});
	});

	it("skips a run whose required credential is missing", async () => {
		const world = fakeWorld();
		world.adapters.set(
			SOURCE_ID,
			adapterOf(() => Effect.succeed(output()), {
				key: SOURCE_CREDENTIAL.FREELANCER_ACCESS_TOKEN,
				requirement: CREDENTIAL_REQUIREMENT.REQUIRED,
			}),
		);

		const result = await collect(world);

		expect(result.status).toBe(RUN_STATUS.SKIPPED);
		expect(world.runs.get(RUN_ID)).toMatchObject({
			errorKind: RUN_ERROR_KIND.CONFIG,
			errorMessage: SOURCE_MESSAGE.CREDENTIAL_MISSING,
		});
		expect(world.sources.get(SOURCE_ID)?.consecutiveFailures).toBe(0);
	});

	it("ignores a run that is no longer queued", async () => {
		const world = fakeWorld();
		world.runs.set(RUN_ID, runRow({ status: RUN_STATUS.SUCCEEDED }));
		world.adapters.set(
			SOURCE_ID,
			adapterOf(() => Effect.succeed(output())),
		);

		const result = await collect(world);

		expect(result.status).toBeNull();
		expect(world.ingested).toEqual([]);
	});
});
