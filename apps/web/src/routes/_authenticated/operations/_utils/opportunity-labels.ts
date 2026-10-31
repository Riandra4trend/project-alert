import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	DATA_QUALITY,
	MATCH_STATUS,
	OPPORTUNITY_MODERATION,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	type TDataQuality,
	type TMatchStatus,
	type TOpportunityModeration,
	type TOpportunityStatus,
	type TOpportunityType,
} from "@app/schemas";
import { match } from "ts-pattern";

export const opportunityTypeLabel = (type: TOpportunityType): string =>
	match(type)
		.with(OPPORTUNITY_TYPE.JOB, () => M.OPPORTUNITY_TYPE_JOB)
		.with(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			() => M.OPPORTUNITY_TYPE_FREELANCE_PROJECT,
		)
		.exhaustive();

export const opportunityStatusLabel = (status: TOpportunityStatus): string =>
	match(status)
		.with(OPPORTUNITY_STATUS.ACTIVE, () => M.OPPORTUNITY_STATUS_ACTIVE)
		.with(OPPORTUNITY_STATUS.EXPIRED, () => M.OPPORTUNITY_STATUS_EXPIRED)
		.with(OPPORTUNITY_STATUS.CLOSED, () => M.OPPORTUNITY_STATUS_CLOSED)
		.with(OPPORTUNITY_STATUS.UNKNOWN, () => M.OPPORTUNITY_STATUS_UNKNOWN)
		.exhaustive();

export const qualityLabel = (quality: TDataQuality): string =>
	match(quality)
		.with(DATA_QUALITY.COMPLETE, () => M.QUALITY_COMPLETE)
		.with(DATA_QUALITY.PARTIAL, () => M.QUALITY_PARTIAL)
		.with(DATA_QUALITY.SUSPECT, () => M.QUALITY_SUSPECT)
		.exhaustive();

export const matchStatusLabel = (status: TMatchStatus): string =>
	match(status)
		.with(MATCH_STATUS.PENDING, () => M.MATCH_PENDING)
		.with(MATCH_STATUS.DONE, () => M.MATCH_DONE)
		.with(MATCH_STATUS.SKIPPED, () => M.MATCH_SKIPPED)
		.exhaustive();

export const moderationLabel = (action: TOpportunityModeration): string =>
	match(action)
		.with(OPPORTUNITY_MODERATION.HIDE, () => M.ACTION_HIDE)
		.with(OPPORTUNITY_MODERATION.UNHIDE, () => M.ACTION_UNHIDE)
		.with(OPPORTUNITY_MODERATION.MARK_CLOSED, () => M.ACTION_MARK_CLOSED)
		.with(OPPORTUNITY_MODERATION.MARK_ACTIVE, () => M.ACTION_MARK_ACTIVE)
		.with(
			OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
			() => M.ACTION_UNLINK_DUPLICATE,
		)
		.exhaustive();
