import type { TSavedSearch, TSavedSearchList } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { toSavedSearch } from "#/opportunity/application/to-saved-dto.ts";
import {
	SavedSearchRepo,
	type TSavedSearchRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const savedSearchList = Effect.fn("savedSearchList")(function* (
	userId: string,
): Effect.fn.Return<
	TSavedSearchList,
	EDatabase,
	TSavedSearchRepoId | TEntitlementServiceId
> {
	const entitlementService = yield* EntitlementService;
	const searchRepo = yield* SavedSearchRepo;

	const grant = yield* entitlementService.forUser(userId);
	const rows = yield* searchRepo.list(userId);
	return {
		items: [...A.map(rows, (row): TSavedSearch => toSavedSearch(row))],
		limit: grant.entitlements.maxSavedSearches,
	};
});
