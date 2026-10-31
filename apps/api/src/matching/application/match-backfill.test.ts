import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { matchBackfill } from "#/matching/application/match-backfill.ts";
import { matchWorldCreate } from "#/matching/application/match-fakes.test-support.ts";
import {
	jobWith,
	PROFILE,
} from "#/matching/domain/match-fixtures.test-support.ts";

const JOB = jobWith({ publishedAt: null });
const BACKFILL = {
	userId: PROFILE.userId,
	requestedAt: "2026-10-25T12:00:00Z",
};

describe("matchBackfill", () => {
	it("inserts matches for the user without scheduling notifications", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [PROFILE],
			alertUserIds: [PROFILE.userId],
			existing: [],
		});

		const outcome = await Effect.runPromise(
			matchBackfill(BACKFILL).pipe(Effect.provide(world.layer)),
		);

		expect(outcome).toEqual({ scanned: 1, created: 1 });
		expect(world.spies.recentFor).toHaveBeenCalledWith(
			PROFILE,
			expect.objectContaining({ afterId: null }),
		);
		expect(world.spies.insertMany).toHaveBeenCalledWith([
			expect.objectContaining({
				userId: PROFILE.userId,
				opportunityId: JOB.id,
			}),
		]);
		expect(world.spies.scheduleMatches).not.toHaveBeenCalled();
		expect(world.spies.markMatched).not.toHaveBeenCalled();
	});

	it("does nothing for users without the alert entitlement", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [PROFILE],
			alertUserIds: [],
			existing: [],
		});

		const outcome = await Effect.runPromise(
			matchBackfill(BACKFILL).pipe(Effect.provide(world.layer)),
		);

		expect(outcome).toEqual({ scanned: 0, created: 0 });
		expect(world.spies.profileOf).not.toHaveBeenCalled();
		expect(world.spies.insertMany).not.toHaveBeenCalled();
	});

	it("does nothing for users without a career profile", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [],
			alertUserIds: [PROFILE.userId],
			existing: [],
		});

		const outcome = await Effect.runPromise(
			matchBackfill(BACKFILL).pipe(Effect.provide(world.layer)),
		);

		expect(outcome).toEqual({ scanned: 0, created: 0 });
		expect(world.spies.recentFor).not.toHaveBeenCalled();
	});
});
