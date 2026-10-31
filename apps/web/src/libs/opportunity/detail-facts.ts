import { formatDateTime } from "@app/format";
import {
	COMPENSATION_PERIOD_LABEL,
	EMPLOYMENT_TYPE_LABEL,
	OPPORTUNITY_UI_MESSAGE,
	PRICING_MODEL_LABEL,
} from "@app/messages";
import {
	EMPLOYMENT_TYPE,
	PRICING_MODEL,
	type TJobDetail,
	type TProjectDetail,
	VISA_SPONSORSHIP,
} from "@app/schemas";
import { match, P } from "ts-pattern";
import { formatAmountRange } from "#/libs/opportunity/compensation.ts";
import { countryLabel } from "#/libs/opportunity/summary-labels.ts";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;
const RATING_DIGITS = 1;

export type TFact = {
	label: string;
	value: string;
	known: boolean;
};

export const factOf = (
	label: string,
	value: string | null | undefined,
): TFact =>
	match(value?.trim())
		.with(
			P.union(P.nullish, ""),
			(): TFact => ({
				label,
				value: OPPORTUNITY_UI_MESSAGE.NOT_SPECIFIED,
				known: false,
			}),
		)
		.otherwise((present): TFact => ({ label, value: present, known: true }));

const yesNo = (value: boolean | null): string | null =>
	match(value)
		.with(true, (): string => DETAIL.YES)
		.with(false, (): string => DETAIL.NO)
		.otherwise((): null => null);

export const jobFacts = (
	job: TJobDetail,
	currency: string | null,
): readonly TFact[] => [
	factOf(
		DETAIL.EMPLOYMENT_TYPE,
		job.employmentType === EMPLOYMENT_TYPE.UNKNOWN
			? null
			: EMPLOYMENT_TYPE_LABEL[job.employmentType],
	),
	factOf(
		DETAIL.ANNUAL_SALARY,
		formatAmountRange(job.salaryAnnualMin, job.salaryAnnualMax, currency),
	),
	factOf(
		DETAIL.VISA,
		match(job.visaSponsorship)
			.with(VISA_SPONSORSHIP.YES, (): string => DETAIL.VISA_YES)
			.with(VISA_SPONSORSHIP.NO, (): string => DETAIL.VISA_NO)
			.with(VISA_SPONSORSHIP.UNKNOWN, (): null => null)
			.exhaustive(),
	),
	factOf(DETAIL.WORK_AUTHORIZATION, job.workAuthorization),
];

const hourlyRange = (
	project: TProjectDetail,
	currency: string | null,
): string | null =>
	match(
		formatAmountRange(project.hourlyRateMin, project.hourlyRateMax, currency),
	)
		.with(P.nullish, (): null => null)
		.otherwise((range): string => `${range} ${COMPENSATION_PERIOD_LABEL.hour}`);

export const projectFacts = (
	project: TProjectDetail,
	currency: string | null,
): readonly TFact[] => [
	factOf(
		DETAIL.PRICING,
		project.pricingModel === PRICING_MODEL.UNKNOWN
			? null
			: PRICING_MODEL_LABEL[project.pricingModel],
	),
	factOf(
		DETAIL.BUDGET,
		formatAmountRange(project.budgetMin, project.budgetMax, currency),
	),
	factOf(DETAIL.HOURLY_RANGE, hourlyRange(project, currency)),
	factOf(DETAIL.DURATION, project.estimatedDuration),
	factOf(DETAIL.WORKLOAD, project.workload),
	factOf(DETAIL.ENGAGEMENT, project.engagementType),
	factOf(
		DETAIL.CLIENT_COUNTRY,
		project.clientCountry === null ? null : countryLabel(project.clientCountry),
	),
	factOf(DETAIL.CLIENT_RATING, project.clientRating?.toFixed(RATING_DIGITS)),
	factOf(DETAIL.CLIENT_VERIFIED, yesNo(project.clientVerified)),
	factOf(
		DETAIL.PROPOSAL_DEADLINE,
		project.proposalDeadline === null
			? null
			: formatDateTime(project.proposalDeadline),
	),
	factOf(DETAIL.BIDS, project.bidCount?.toString()),
];
