import { A } from "@mobily/ts-belt";
import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	QUALITY_ISSUE,
	VISA_SPONSORSHIP,
} from "@app/schemas";
import type { TJobDraft, TProjectDraft } from "#/opportunity/index.ts";
import { annualizeSalary } from "#/source/domain/normalization/annualize.ts";
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";
import { employmentTypeFrom } from "#/source/domain/normalization/employment.ts";

export const jobBlockOf = (input: TDraftInput): TJobDraft | null => {
	const implausible = A.includes(
		input.compensation.issues,
		QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE,
	);
	const annual = implausible
		? { min: null, max: null }
		: annualizeSalary(input.compensation.compensation);
	return input.type === OPPORTUNITY_TYPE.JOB
		? {
				employmentType: employmentTypeFrom(input.employmentLabels),
				salaryAnnualMin: annual.min,
				salaryAnnualMax: annual.max,
				visaSponsorship: VISA_SPONSORSHIP.UNKNOWN,
				qualifications: null,
				workAuthorization: null,
			}
		: null;
};

export const projectBlockOf = (input: TDraftInput): TProjectDraft | null => {
	const compensation = input.compensation.compensation;
	const hourly =
		input.pricingModel === PRICING_MODEL.HOURLY ||
		compensation.period === COMPENSATION_PERIOD.HOUR;
	const fixed =
		input.pricingModel === PRICING_MODEL.FIXED ||
		compensation.period === COMPENSATION_PERIOD.PROJECT;
	return input.type === OPPORTUNITY_TYPE.FREELANCE_PROJECT
		? {
				pricingModel: input.pricingModel,
				budgetMin: fixed && !hourly ? compensation.min : null,
				budgetMax: fixed && !hourly ? compensation.max : null,
				hourlyRateMin: hourly ? compensation.min : null,
				hourlyRateMax: hourly ? compensation.max : null,
				estimatedDuration: null,
				workload: input.workload,
				deliverables: null,
				clientCountry: null,
				clientRating: null,
				clientVerified: null,
				proposalDeadline: null,
				engagementType: null,
				bidCount: input.bidCount,
			}
		: null;
};
