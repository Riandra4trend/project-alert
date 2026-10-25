import { OPPORTUNITY_MESSAGE } from "@app/messages";
import type { TOpportunitySaveInput, TSavedOpportunity } from "@app/schemas";
import { Effect } from "effect";
import { savedLimitMessageOf } from "#/opportunity/application/saved-limit.ts";
import { toSavedOpportunity } from "#/opportunity/application/to-saved-dto.ts";
import {
	SavedOpportunityRepo,
	type TSavedOpportunityRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import { EForbidden, ENotFound, type EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const savedLimitCheck = Effect.fn("savedLimitCheck")(function* (
	userId: string,
): Effect.fn.Return<
	void,
	EForbidden | EDatabase,
	TSavedOpportunityRepoId | TEntitlementServiceId
> {
	const entitlementService = yield* EntitlementService;
	const savedRepo = yield* SavedOpportunityRepo;

	const grant = yield* entitlementService.forUser(userId);
	const limit = grant.entitlements.maxSavedOpportunities;
	if (limit === null) {
		return;
	}
	const used = yield* savedRepo.count(userId);
	if (used >= limit) {
		return yield* new EForbidden({
			message: savedLimitMessageOf(
				limit,
				OPPORTUNITY_MESSAGE.SAVED_LIMIT,
				OPPORTUNITY_MESSAGE.SAVED_UNAVAILABLE,
			),
		});
	}
});

export const savedOpportunityAdd = Effect.fn("savedOpportunityAdd")(function* (
	input: TOpportunitySaveInput,
	userId: string,
	now: Date = new Date(),
): Effect.fn.Return<
	TSavedOpportunity,
	ENotFound | EForbidden | EDatabase,
	TSavedOpportunityRepoId | TEntitlementServiceId
> {
	const savedRepo = yield* SavedOpportunityRepo;

	const available = yield* savedRepo.isAvailable(input.opportunityId);
	if (!available) {
		return yield* new ENotFound({ message: OPPORTUNITY_MESSAGE.NOT_FOUND });
	}

	const existing = yield* savedRepo.find(input.opportunityId, userId);
	if (existing === null) {
		yield* savedLimitCheck(userId);
	}

	yield* savedRepo.save(input, userId);
	const saved = yield* savedRepo.find(input.opportunityId, userId);
	if (saved === null) {
		return yield* new ENotFound({ message: OPPORTUNITY_MESSAGE.NOT_FOUND });
	}

	return toSavedOpportunity(saved, now);
});
