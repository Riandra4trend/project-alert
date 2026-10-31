import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { matchWorldCreate } from "#/matching/application/match-fakes.test-support.ts";
import { matchOpportunities } from "#/matching/application/match-opportunities.ts";
import {
	jobWith,
	PROFILE,
	profileWith,
} from "#/matching/domain/match-fixtures.test-support.ts";
import { SCORING_VERSION } from "#/matching/domain/match-weights.ts";

const SUBSCRIBER = PROFILE;
const FREE_USER = profileWith({}, {}, { userId: "user-free" });
const PICKY_USER = profileWith(
	{ excludedKeywords: ["backend"] },
	{},
	{ userId: "user-picky" },
);
const JOB = jobWith({ publishedAt: null });
const SECOND_JOB = jobWith({
	id: "33333333-3333-4333-8333-333333333333",
	publishedAt: null,
});
const MISSING_ID = "44444444-4444-4444-8444-444444444444";
const JOB_KEY = {
	opportunityIds: [JOB.id, SECOND_JOB.id, MISSING_ID],
	batchKey: "run-1",
};
const SCORE = 60;

describe("matchOpportunities", () => {
	it("inserts entitled matches, schedules them and marks every id done", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB, SECOND_JOB],
			profiles: [SUBSCRIBER, FREE_USER, PICKY_USER],
			alertUserIds: [SUBSCRIBER.userId, PICKY_USER.userId],
			existing: [],
		});

		const outcome = await Effect.runPromise(
			matchOpportunities(JOB_KEY).pipe(Effect.provide(world.layer)),
		);

		expect(outcome).toEqual({
			opportunities: 2,
			candidates: 2,
			matched: 2,
			created: 2,
		});
		expect(world.spies.insertMany).toHaveBeenCalledWith([
			expect.objectContaining({
				userId: SUBSCRIBER.userId,
				opportunityId: JOB.id,
				score: SCORE,
				scoringVersion: SCORING_VERSION,
			}),
			expect.objectContaining({
				userId: SUBSCRIBER.userId,
				opportunityId: SECOND_JOB.id,
			}),
		]);
		expect(world.spies.scheduleMatches).toHaveBeenCalledWith([
			{
				userId: SUBSCRIBER.userId,
				opportunityId: JOB.id,
				matchId: "match-1",
				score: SCORE,
			},
			{
				userId: SUBSCRIBER.userId,
				opportunityId: SECOND_JOB.id,
				matchId: "match-2",
				score: SCORE,
			},
		]);
		expect(world.spies.markMatched).toHaveBeenCalledWith(
			JOB_KEY.opportunityIds,
		);
	});

	it("schedules only newly inserted matches", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB, SECOND_JOB],
			profiles: [SUBSCRIBER],
			alertUserIds: [SUBSCRIBER.userId],
			existing: [`${SUBSCRIBER.userId}/${JOB.id}`],
		});

		const outcome = await Effect.runPromise(
			matchOpportunities(JOB_KEY).pipe(Effect.provide(world.layer)),
		);

		expect(outcome.created).toBe(1);
		expect(world.spies.scheduleMatches).toHaveBeenCalledTimes(1);
		expect(world.spies.scheduleMatches).toHaveBeenCalledWith([
			expect.objectContaining({ opportunityId: SECOND_JOB.id }),
		]);
	});

	it("is safe to replay", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [SUBSCRIBER],
			alertUserIds: [SUBSCRIBER.userId],
			existing: [],
		});
		const run = matchOpportunities(JOB_KEY).pipe(Effect.provide(world.layer));

		await Effect.runPromise(run);
		const replay = await Effect.runPromise(run);

		expect(replay.created).toBe(0);
		expect(world.stored.size).toBe(1);
		expect(world.spies.scheduleMatches).toHaveBeenCalledTimes(1);
		expect(world.spies.markMatched).toHaveBeenCalledTimes(2);
	});

	it("marks opportunities done when nobody qualifies", async (): Promise<void> => {
		const world = matchWorldCreate({
			opportunities: [JOB],
			profiles: [FREE_USER],
			alertUserIds: [],
			existing: [],
		});

		const outcome = await Effect.runPromise(
			matchOpportunities(JOB_KEY).pipe(Effect.provide(world.layer)),
		);

		expect(outcome.created).toBe(0);
		expect(world.spies.scheduleMatches).not.toHaveBeenCalled();
		expect(world.spies.markMatched).toHaveBeenCalledWith(
			JOB_KEY.opportunityIds,
		);
	});
});
