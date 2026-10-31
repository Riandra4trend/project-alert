import { ACTIVITY_ACTION } from "@app/activity";
import type { TCareerProfileFields } from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it } from "vitest";
import { profileGet } from "#/profile/application/profile-get.ts";
import { profileUpdate } from "#/profile/application/profile-update.ts";
import {
	CareerProfileRepo,
	type TCareerProfileRecord,
} from "#/profile/domain/career-profile.ts";
import { PROFILE_DEFAULTS } from "#/profile/domain/profile-defaults.ts";
import { JobQueueService } from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { ActivityRecorder } from "#/shared/activity-recorder.ts";

const OWNER = "user-owner";
const OTHER = "user-other";
const UPDATED_AT = new Date("2026-10-01T00:00:00Z");

type TWorld = {
	profiles: Map<string, TCareerProfileRecord>;
	activities: unknown[];
	published: unknown[];
};

const worldOf = (): TWorld => ({
	profiles: new Map([
		[
			OTHER,
			{
				...PROFILE_DEFAULTS,
				headline: "Secret headline",
				userId: OTHER,
				updatedAt: UPDATED_AT,
			},
		],
	]),
	activities: [],
	published: [],
});

const layerOf = (world: TWorld) =>
	Layer.mergeAll(
		Layer.succeed(
			CareerProfileRepo,
			CareerProfileRepo.of({
				findByUserId: (userId) =>
					Effect.succeed(world.profiles.get(userId) ?? null),
				upsert: (fields, userId) =>
					Effect.sync((): TCareerProfileRecord => {
						const record = { ...fields, userId, updatedAt: UPDATED_AT };
						world.profiles.set(userId, record);
						return record;
					}),
			}),
		),
		Layer.succeed(
			ActivityRecorder,
			ActivityRecorder.of({
				insert: (entry) =>
					Effect.sync((): void => {
						world.activities.push(entry);
					}),
			}),
		),
		Layer.succeed(
			JobQueueService,
			JobQueueService.of({
				publish: (name, payload) =>
					Effect.sync((): void => {
						world.published.push({ name, payload });
					}),
			}),
		),
	);

const input: TCareerProfileFields = {
	...PROFILE_DEFAULTS,
	headline: "Data engineer",
	skills: ["Python", "python", "sklearn"],
};

describe("profileGet", () => {
	it("returns defaults for a user without a profile and never another user's data", async (): Promise<void> => {
		const profile = await Effect.runPromise(
			profileGet(OWNER).pipe(Effect.provide(layerOf(worldOf()))),
		);

		expect(profile.exists).toBe(false);
		expect(profile.headline).toBeNull();
		expect(profile.matchThreshold).toBe(50);
		expect(profile.opportunityTypes).toHaveLength(2);
		expect(profile.updatedAt).toBeNull();
	});
});

describe("profileUpdate", () => {
	it("writes only the session user's profile with normalized skills and requests a backfill", async (): Promise<void> => {
		const world = worldOf();

		const profile = await Effect.runPromise(
			profileUpdate(input, OWNER).pipe(Effect.provide(layerOf(world))),
		);

		expect(profile.exists).toBe(true);
		expect(profile.skills).toEqual(["python", "scikit_learn"]);
		expect(world.profiles.get(OWNER)?.headline).toBe("Data engineer");
		expect(world.profiles.get(OTHER)?.headline).toBe("Secret headline");
		expect(world.activities).toEqual([
			expect.objectContaining({
				actorId: OWNER,
				resourceId: OWNER,
				action: ACTIVITY_ACTION.CAREER_PROFILE_UPDATE,
			}),
		]);
		expect(world.published).toEqual([
			{
				name: QUEUE_NAME.MATCH_BACKFILL,
				payload: { userId: OWNER, requestedAt: expect.any(String) },
			},
		]);
	});
});
