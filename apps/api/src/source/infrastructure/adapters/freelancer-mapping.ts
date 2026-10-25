import { A } from "@mobily/ts-belt";
import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
	type TCompensationPeriod,
	type TPricingModel,
} from "@app/schemas";
import { match } from "ts-pattern";
import { resolveCompensation } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";
import { presentOnly } from "#/source/domain/normalization/present.ts";
import type { TFreelancerProject } from "#/source/infrastructure/adapters/freelancer-schema.ts";

const PROJECT_URL_BASE = "https://www.freelancer.com/projects/";
const PROJECT_TYPE = { FIXED: "fixed", HOURLY: "hourly" } as const;
const WORKLOAD_SEPARATOR = " hours per ";
const pricingOf = (type: string | null | undefined): TPricingModel =>
	match(type)
		.with(PROJECT_TYPE.FIXED, (): TPricingModel => PRICING_MODEL.FIXED)
		.with(PROJECT_TYPE.HOURLY, (): TPricingModel => PRICING_MODEL.HOURLY)
		.otherwise((): TPricingModel => PRICING_MODEL.UNKNOWN);

const periodOf = (pricing: TPricingModel): TCompensationPeriod =>
	match(pricing)
		.with(
			PRICING_MODEL.FIXED,
			(): TCompensationPeriod => COMPENSATION_PERIOD.PROJECT,
		)
		.with(
			PRICING_MODEL.HOURLY,
			(): TCompensationPeriod => COMPENSATION_PERIOD.HOUR,
		)
		.with(
			PRICING_MODEL.UNKNOWN,
			(): TCompensationPeriod => COMPENSATION_PERIOD.UNKNOWN,
		)
		.exhaustive();

const workloadOf = (project: TFreelancerProject): string | null => {
	const commitment = project.hourly_project_info?.commitment;
	return commitment?.hours && commitment.interval
		? String(commitment.hours) + WORKLOAD_SEPARATOR + commitment.interval
		: null;
};

export const freelancerDraftInput = (
	project: TFreelancerProject,
	sourceId: string,
): TDraftInput => {
	const pricingModel = pricingOf(project.type);
	const url = PROJECT_URL_BASE + project.seo_url;
	const skillNames = A.map(project.jobs ?? [], (job): string => job.name);
	return {
		...DRAFT_INPUT_DEFAULTS,
		type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		sourceId,
		sourceOpportunityId: String(project.id),
		listingUrl: url,
		applyUrl: url,
		title: project.title,
		description: project.description ?? project.preview_description ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.TEXT,
		organizationName: null,
		publishedAt: project.time_submitted ?? project.submitdate ?? null,
		eligibility: parseEligibility(null),
		remoteType:
			project.local === true ? REMOTE_TYPE.ONSITE : REMOTE_TYPE.REMOTE,
		tags: skillNames,
		explicitSkills: skillNames,
		categoryHints: presentOnly(
			A.map(
				project.jobs ?? [],
				(job): string | null => job.category?.name ?? null,
			),
		),
		compensation: resolveCompensation({
			min: project.budget?.minimum ?? null,
			max: project.budget?.maximum ?? null,
			currency: project.currency?.code ?? null,
			period: periodOf(pricingModel),
			text: null,
		}),
		pricingModel,
		bidCount: project.bid_stats?.bid_count ?? null,
		workload: workloadOf(project),
		sourceMetadata: {
			language: project.language ?? null,
			seoUrl: project.seo_url,
		},
	};
};
