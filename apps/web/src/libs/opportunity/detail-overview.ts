import { formatDateTime } from "@app/format";
import {
	CATEGORY_LABEL,
	INDUSTRY_LABEL,
	OPPORTUNITY_UI_MESSAGE,
	REGION_LABEL,
	REMOTE_TYPE_LABEL,
	SENIORITY_LABEL,
} from "@app/messages";
import {
	ELIGIBILITY_SCOPE,
	REMOTE_TYPE,
	SENIORITY,
	type TEligibility,
	type TOpportunityDetail,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import { formatCompensation } from "#/libs/opportunity/compensation.ts";
import { factOf, type TFact } from "#/libs/opportunity/detail-facts.ts";
import { labelOf } from "#/libs/opportunity/filter-options.ts";
import { countryLabel } from "#/libs/opportunity/summary-labels.ts";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

const known = (label: string, value: string): TFact => ({
	label,
	value,
	known: true,
});

const unknown = (label: string, value: string): TFact => ({
	label,
	value,
	known: false,
});

export const overviewFacts = (detail: TOpportunityDetail): readonly TFact[] => [
	factOf(DETAIL.COMPENSATION, formatCompensation(detail.compensation)),
	factOf(DETAIL.LOCATION, detail.locationText),
	factOf(
		DETAIL.WORK_ARRANGEMENT,
		detail.remoteType === REMOTE_TYPE.UNKNOWN
			? null
			: REMOTE_TYPE_LABEL[detail.remoteType],
	),
	factOf(
		DETAIL.SENIORITY,
		detail.seniority === SENIORITY.UNKNOWN
			? null
			: SENIORITY_LABEL[detail.seniority],
	),
	factOf(
		DETAIL.CATEGORY,
		match(detail.category)
			.with(P.nullish, (): null => null)
			.otherwise((key): string => labelOf(CATEGORY_LABEL, key, key)),
	),
	factOf(
		DETAIL.INDUSTRY,
		match(detail.industry)
			.with(P.nullish, (): null => null)
			.otherwise((key): string => labelOf(INDUSTRY_LABEL, key, key)),
	),
];

export const dateFacts = (detail: TOpportunityDetail): readonly TFact[] => [
	match(detail.publishedAt)
		.with(
			P.nullish,
			(): TFact => unknown(DETAIL.PUBLISHED, DETAIL.PUBLISHED_UNKNOWN),
		)
		.otherwise((date): TFact => known(DETAIL.PUBLISHED, formatDateTime(date))),
	known(DETAIL.FIRST_SEEN, formatDateTime(detail.firstSeenAt)),
	known(DETAIL.LAST_VERIFIED, formatDateTime(detail.lastVerifiedAt)),
	factOf(
		DETAIL.DEADLINE,
		match(detail.applicationDeadline)
			.with(P.nullish, (): null => null)
			.otherwise((date): string => formatDateTime(date)),
	),
];

export type TEligibilityView = {
	summary: string | null;
	countries: readonly string[];
	regions: readonly string[];
	text: string | null;
};

export const eligibilityView = (
	eligibility: TEligibility,
): TEligibilityView => ({
	summary: match(eligibility.scope)
		.with(
			ELIGIBILITY_SCOPE.WORLDWIDE,
			(): string => DETAIL.ELIGIBILITY_WORLDWIDE,
		)
		.with(ELIGIBILITY_SCOPE.RESTRICTED, (): null => null)
		.with(ELIGIBILITY_SCOPE.UNKNOWN, (): string => DETAIL.ELIGIBILITY_UNKNOWN)
		.exhaustive(),
	countries: A.map(eligibility.countries, countryLabel),
	regions: A.map(eligibility.regions, (region) =>
		labelOf(REGION_LABEL, region, region),
	),
	text: match(eligibility.text?.trim())
		.with(P.union(P.nullish, ""), (): null => null)
		.otherwise((text): string => text),
});
