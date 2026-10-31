import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { matchWorldCreate } from "#/matching/application/match-fakes.test-support.ts";
import { MATCH_SWEEP, matchSweep } from "#/matching/application/match-sweep.ts";
import {
	jobWith,
	PROFILE,
} from "#/matching/domain/match-fixtures.test-support.ts";

const JOB = jobWith({ publishedAt: null });

describe("matchSweep", () => {
	it("matches pending opportunities older than the grace period", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [PROFILE],
			alertUserIds: [PROFILE.userId],
			existing: [],
		});
		world.spies.pendingIds.mockReturnValueOnce(Effect.succeed([JOB.id]));
		const startedAt = Date.now();

		const outcome = await Effect.runPromise(
			matchSweep().pipe(Effect.provide(world.layer)),
		);

		expect(outcome).toEqual({ batches: 1, opportunities: 1, created: 1 });
		const [updatedBefore, limit] = world.spies.pendingIds.mock.calls[0] ?? [];
		expect(limit).toBe(MATCH_SWEEP.BATCH_SIZE);
		expect(Number(updatedBefore)).toBeLessThanOrEqual(
			startedAt - MATCH_SWEEP.GRACE_MS + 1_000,
		);
		expect(world.spies.markMatched).toHaveBeenCalledWith([JOB.id]);
		expect(world.spies.scheduleMatches).toHaveBeenCalledTimes(1);
	});

	it("stops when nothing is pending", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [PROFILE],
			alertUserIds: [PROFILE.userId],
			existing: [],
		});

		const outcome = await Effect.runPromise(
			matchSweep().pipe(Effect.provide(world.layer)),
		);

		expect(outcome).toEqual({ batches: 0, opportunities: 0, created: 0 });
		expect(world.spies.opportunitiesByIds).not.toHaveBeenCalled();
	});
});
