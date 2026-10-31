import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	DEMO_ENGAGEMENT,
	DEMO_FREELANCE_LABEL,
	type TDemoBrief,
} from "#/scripts/demo/demo-brief-kit.ts";
import type { TDemoClientPlace } from "#/scripts/demo/demo-client-places.ts";
import {
	DEMO_PATH,
	DEMO_SOURCE_METADATA,
	type TDemoModeration,
	type TDemoSourceId,
} from "#/scripts/demo/demo-constants.ts";
import {
	budgetLineOf,
	projectDescriptionOf,
	rateLineOf,
} from "#/scripts/demo/demo-copy.ts";
import { DEMO_PAY_RULE } from "#/scripts/demo/demo-job-terms.ts";
import {
	listingUrlOf,
	roundTo,
	type TDemoListing,
} from "#/scripts/demo/demo-listing.ts";
import { resolveCompensation } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
} from "#/source/domain/normalization/draft-input.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";

export type TDemoProjectPick = {
	sourceId: TDemoSourceId;
	externalId: string;
	client: string | null;
	brief: TDemoBrief;
	place: TDemoClientPlace;
	seenAt: Date;
	publishedAt: Date;
	proposalDeadline: Date;
	rating: number | null;
	verified: boolean;
	bids: number;
	moderation: TDemoModeration;
};

const DELIVERABLE_SEPARATOR = "\n";

export const demoProjectListingOf = (pick: TDemoProjectPick): TDemoListing => {
	const hourly = pick.brief.pricing === PRICING_MODEL.HOURLY;
	const step = hourly ? DEMO_PAY_RULE.HOURLY_STEP : DEMO_PAY_RULE.BUDGET_STEP;
	const [low, high] = pick.brief.budget;
	const min = roundTo(low * pick.place.pay, step);
	const max = roundTo(high * pick.place.pay, step);
	const currency = pick.place.currency;
	const listingUrl = listingUrlOf(
		pick.sourceId,
		DEMO_PATH.PROJECTS,
		pick.externalId,
		pick.brief.title,
	);
	return {
		input: {
			...DRAFT_INPUT_DEFAULTS,
			type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			sourceId: pick.sourceId,
			sourceOpportunityId: pick.externalId,
			listingUrl,
			applyUrl: null,
			title: pick.brief.title,
			description: projectDescriptionOf({
				client: pick.client,
				goal: pick.brief.goal,
				scope: pick.brief.scope,
				skills: pick.brief.skills,
				duration: pick.brief.duration,
				workload: pick.brief.workload,
				payLine: hourly
					? rateLineOf(currency, min, max)
					: budgetLineOf(currency, min, max),
			}),
			descriptionFormat: DESCRIPTION_FORMAT.TEXT,
			organizationName: pick.client,
			publishedAt: pick.publishedAt.toISOString(),
			locationText: pick.place.location,
			eligibility: parseEligibility(pick.place.eligibility),
			remoteType: REMOTE_TYPE.REMOTE,
			tags: pick.brief.skills,
			employmentLabels: [DEMO_FREELANCE_LABEL],
			compensation: resolveCompensation({
				min,
				max,
				currency,
				period: hourly ? COMPENSATION_PERIOD.HOUR : COMPENSATION_PERIOD.PROJECT,
				text: null,
			}),
			pricingModel: pick.brief.pricing,
			bidCount: pick.bids,
			workload: pick.brief.workload,
			sourceMetadata: DEMO_SOURCE_METADATA,
		},
		seenAt: pick.seenAt,
		jobExtras: null,
		projectExtras: {
			estimatedDuration: pick.brief.duration,
			deliverables: A.join(pick.brief.scope, DELIVERABLE_SEPARATOR),
			clientCountry: pick.place.country,
			clientRating: pick.rating,
			clientVerified: pick.client === null ? null : pick.verified,
			proposalDeadline: pick.proposalDeadline,
			engagementType: hourly
				? DEMO_ENGAGEMENT.ONGOING
				: DEMO_ENGAGEMENT.ONE_TIME,
		},
		moderation: pick.moderation,
	};
};
