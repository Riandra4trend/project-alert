import { OPPORTUNITY_MESSAGE } from "@app/messages";
import type { TSavedSearchIdInput } from "@app/schemas";
import { Effect } from "effect";
import {
	SavedSearchRepo,
	type TSavedSearchRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import { ENotFound, type EDatabase } from "#/shared/errors.ts";

export const savedSearchRemove = Effect.fn("savedSearchRemove")(function* (
	input: TSavedSearchIdInput,
	userId: string,
): Effect.fn.Return<
	TSavedSearchIdInput,
	ENotFound | EDatabase,
	TSavedSearchRepoId
> {
	const searchRepo = yield* SavedSearchRepo;
	const removed = yield* searchRepo.remove(input.id, userId);
	if (!removed) {
		return yield* new ENotFound({
			message: OPPORTUNITY_MESSAGE.SEARCH_NOT_FOUND,
		});
	}
	return { id: input.id };
});
