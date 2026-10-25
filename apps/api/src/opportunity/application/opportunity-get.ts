import { OPPORTUNITY_MESSAGE } from "@app/messages";
import type { TOpportunityDetail, TOpportunityIdInput } from "@app/schemas";
import { Effect } from "effect";
import { toOpportunityDetail } from "#/opportunity/application/to-opportunity-detail-dto.ts";
import {
	isListingLocked,
	listingCutoffOf,
	unlockAtOf,
} from "#/opportunity/domain/opportunity-access.ts";
import {
	OpportunityRepo,
	type TOpportunityRepoId,
} from "#/opportunity/domain/opportunity.ts";
import { EForbidden, ENotFound, type EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const UNLOCK_LOCALE = "en-GB";
const UNLOCK_TIME_ZONE = "UTC";

const unlockFormat = new Intl.DateTimeFormat(UNLOCK_LOCALE, {
	dateStyle: "medium",
	timeStyle: "short",
	timeZone: UNLOCK_TIME_ZONE,
});

export const unlockLabelOf = (unlockAt: Date): string =>
	`${unlockFormat.format(unlockAt)} ${OPPORTUNITY_MESSAGE.UTC_SUFFIX}`;

export const opportunityGet = Effect.fn("opportunityGet")(function* (
	input: TOpportunityIdInput,
	viewerId: string | null,
	now: Date = new Date(),
): Effect.fn.Return<
	TOpportunityDetail,
	ENotFound | EForbidden | EDatabase,
	TOpportunityRepoId | TEntitlementServiceId
> {
	const entitlementService = yield* EntitlementService;
	const opportunityRepo = yield* OpportunityRepo;

	const row = yield* opportunityRepo.findDetail(input.id, viewerId);
	if (row === null) {
		return yield* new ENotFound({ message: OPPORTUNITY_MESSAGE.NOT_FOUND });
	}

	const grant = yield* entitlementService.forUser(viewerId);
	const delayHours = grant.entitlements.listingDelayHours;
	if (isListingLocked(row.firstSeenAt, listingCutoffOf(now, delayHours))) {
		return yield* new EForbidden({
			message: OPPORTUNITY_MESSAGE.LOCKED_UNTIL(
				unlockLabelOf(unlockAtOf(row.firstSeenAt, delayHours)),
			),
		});
	}

	const provenance = yield* opportunityRepo.provenance(
		row.duplicateOfId ?? row.id,
	);
	const matchInfo =
		viewerId !== null && grant.entitlements.matchExplanations
			? yield* opportunityRepo.matchFor(viewerId, row.id)
			: null;

	return toOpportunityDetail(row, provenance, matchInfo, now);
});
