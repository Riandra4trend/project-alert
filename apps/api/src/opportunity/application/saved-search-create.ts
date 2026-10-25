import { OPPORTUNITY_MESSAGE } from "@app/messages";
import type { TSavedSearch, TSavedSearchCreateInput } from "@app/schemas";
import { Effect } from "effect";
import { savedLimitMessageOf } from "#/opportunity/application/saved-limit.ts";
import { toSavedSearch } from "#/opportunity/application/to-saved-dto.ts";
import {
	SavedSearchRepo,
	type TSavedSearchRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import { EForbidden, type EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const savedSearchCreate = Effect.fn("savedSearchCreate")(function* (
	input: TSavedSearchCreateInput,
	userId: string,
): Effect.fn.Return<
	TSavedSearch,
	EForbidden | EDatabase,
	TSavedSearchRepoId | TEntitlementServiceId
> {
	const entitlementService = yield* EntitlementService;
	const searchRepo = yield* SavedSearchRepo;

	const grant = yield* entitlementService.forUser(userId);
	const limit = grant.entitlements.maxSavedSearches;
	const used = yield* searchRepo.count(userId);
	if (used >= limit) {
		return yield* new EForbidden({
			message: savedLimitMessageOf(
				limit,
				OPPORTUNITY_MESSAGE.SEARCH_LIMIT,
				OPPORTUNITY_MESSAGE.SEARCH_UNAVAILABLE,
			),
		});
	}

	const row = yield* searchRepo.create(input, userId);
	return toSavedSearch(row);
});
