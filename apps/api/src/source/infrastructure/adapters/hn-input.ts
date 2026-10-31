import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	type TCompensationPeriod,
	type TOpportunityType,
	type TPricingModel,
} from "@app/schemas";
import { match } from "ts-pattern";
import { parseCompensationText } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";
import { detectRemoteType } from "#/source/domain/normalization/remote-type.ts";
import type { THnPosting } from "#/source/infrastructure/adapters/hn-posting.ts";
import {
	HN_ITEM_URL,
	type THnItem,
} from "#/source/infrastructure/adapters/hn-thread.ts";

const pricingFromPeriod = (period: TCompensationPeriod): TPricingModel =>
	match(period)
		.with(COMPENSATION_PERIOD.HOUR, (): TPricingModel => PRICING_MODEL.HOURLY)
		.with(COMPENSATION_PERIOD.PROJECT, (): TPricingModel => PRICING_MODEL.FIXED)
		.otherwise((): TPricingModel => PRICING_MODEL.UNKNOWN);
export const hnDraftInput = (
	comment: THnItem,
	thread: THnItem,
	sourceId: string,
	posting: THnPosting,
	type: TOpportunityType,
): TDraftInput => {
	const url = HN_ITEM_URL + String(comment.id);
	const compensation = parseCompensationText(posting.salaryText);
	return {
		...DRAFT_INPUT_DEFAULTS,
		type,
		sourceId,
		sourceOpportunityId: String(comment.id),
		listingUrl: url,
		applyUrl: url,
		title: posting.title,
		description: comment.text ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.HTML,
		organizationName: posting.company,
		publishedAt: comment.time ?? null,
		locationText: posting.locationText,
		eligibility: parseEligibility(posting.eligibilityText),
		remoteType: detectRemoteType(posting.segments),
		seniorityLabels: posting.segments,
		employmentLabels: posting.segments,
		compensation,
		pricingModel:
			type === OPPORTUNITY_TYPE.FREELANCE_PROJECT
				? pricingFromPeriod(compensation.compensation.period)
				: PRICING_MODEL.UNKNOWN,
		sourceMetadata: { threadId: thread.id, threadTitle: thread.title ?? null },
	};
};
