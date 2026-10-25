import { MATCH_MESSAGE } from "@app/messages";
import type { TMatchFeedbackInput } from "@app/schemas";
import { Clock, Effect } from "effect";
import {
	MatchRepo,
	type TMatchFeedbackRow,
	type TMatchRepoId,
} from "#/matching/domain/match-repository.ts";
import { type EDatabase, ENotFound } from "#/shared/errors.ts";

export const matchFeedback = Effect.fn("matchFeedback")(function* (
	input: TMatchFeedbackInput,
	userId: string,
): Effect.fn.Return<TMatchFeedbackRow, EDatabase | ENotFound, TMatchRepoId> {
	const matchRepo = yield* MatchRepo;
	const now = new Date(yield* Clock.currentTimeMillis);
	const row = yield* matchRepo.feedbackSet(input, userId, now);

	if (row === null) {
		return yield* new ENotFound({ message: MATCH_MESSAGE.NOT_FOUND });
	}

	return row;
});
