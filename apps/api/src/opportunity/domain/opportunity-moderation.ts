import {
	OPPORTUNITY_MODERATION,
	OPPORTUNITY_STATUS,
	type TOpportunityModeration,
	type TOpportunityStatus,
} from "@app/schemas";
import { match } from "ts-pattern";
import type { TModerationPatch } from "#/opportunity/domain/opportunity-admin.ts";
import type { TOpportunityRow } from "#/opportunity/domain/opportunity.ts";

type TModerated = Pick<
	TOpportunityRow,
	"hiddenAt" | "status" | "duplicateOfId"
>;

const statusPatch = (
	row: TModerated,
	status: TOpportunityStatus,
	now: Date,
): TModerationPatch =>
	row.status === status ? {} : { status, statusChangedAt: now };

export const moderationPatchOf = (
	row: TModerated,
	action: TOpportunityModeration,
	now: Date,
): TModerationPatch | null =>
	match(action)
		.with(
			OPPORTUNITY_MODERATION.HIDE,
			(): TModerationPatch => ({ hiddenAt: row.hiddenAt ?? now }),
		)
		.with(
			OPPORTUNITY_MODERATION.UNHIDE,
			(): TModerationPatch => ({ hiddenAt: null }),
		)
		.with(
			OPPORTUNITY_MODERATION.MARK_CLOSED,
			(): TModerationPatch => statusPatch(row, OPPORTUNITY_STATUS.CLOSED, now),
		)
		.with(
			OPPORTUNITY_MODERATION.MARK_ACTIVE,
			(): TModerationPatch => statusPatch(row, OPPORTUNITY_STATUS.ACTIVE, now),
		)
		.with(
			OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
			(): TModerationPatch | null =>
				row.duplicateOfId === null ? null : { duplicateOfId: null },
		)
		.exhaustive();
