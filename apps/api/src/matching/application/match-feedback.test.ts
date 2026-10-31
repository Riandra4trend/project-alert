import { MATCH_FEEDBACK } from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import { matchFeedback } from "#/matching/application/match-feedback.ts";
import {
	MatchRepo,
	type TMatchRepo,
	type TMatchRepoId,
} from "#/matching/domain/match-repository.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";

const MATCH_ID = "55555555-5555-4555-8555-555555555555";
const USER_ID = "user-1";
const INPUT = { id: MATCH_ID, feedback: MATCH_FEEDBACK.RELEVANT };

const layerWith = (
	feedbackSet: TMatchRepo["feedbackSet"],
): Layer.Layer<TMatchRepoId> =>
	Layer.succeed(
		MatchRepo,
		MatchRepo.of({
			insertMany: vi.fn(),
			markMatched: vi.fn(),
			list: vi.fn(),
			counts: vi.fn(),
			feedbackSet,
		}),
	);

describe("matchFeedback", () => {
	it("records feedback on the user's own match", async (): Promise<void> => {
		const feedbackSet = vi.fn<TMatchRepo["feedbackSet"]>(() =>
			Effect.succeed({ id: MATCH_ID, feedback: MATCH_FEEDBACK.RELEVANT }),
		);

		const result = await Effect.runPromise(
			matchFeedback(INPUT, USER_ID).pipe(
				Effect.provide(layerWith(feedbackSet)),
			),
		);

		expect(result).toEqual({ id: MATCH_ID, feedback: MATCH_FEEDBACK.RELEVANT });
		expect(feedbackSet).toHaveBeenCalledWith(INPUT, USER_ID, expect.any(Date));
	});

	it("reports not found for a match the user does not own", async (): Promise<void> => {
		const feedbackSet = vi.fn<TMatchRepo["feedbackSet"]>(() =>
			Effect.succeed(null),
		);

		const error = await Effect.runPromise(
			matchFeedback(INPUT, USER_ID).pipe(
				Effect.flip,
				Effect.provide(layerWith(feedbackSet)),
			),
		);

		expect(error._tag).toBe(ERROR_TAG.NOT_FOUND);
	});
});
