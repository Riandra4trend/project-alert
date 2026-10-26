import { OPPORTUNITY_TYPE, type TVisaSponsorship } from "@app/schemas";
import {
	DEMO_PATH,
	DEMO_SOURCE_METADATA,
	type TDemoModeration,
	type TDemoSourceId,
} from "#/scripts/demo/demo-constants.ts";
import { jobDescriptionOf } from "#/scripts/demo/demo-copy.ts";
import {
	jobPayLineOf,
	jobPayOf,
	type TDemoJobPayPick,
} from "#/scripts/demo/demo-job-pay.ts";
import {
	listingUrlOf,
	type TDemoListing,
} from "#/scripts/demo/demo-listing.ts";
import { DEMO_DUTIES } from "#/scripts/demo/demo-role-kit.ts";
import { resolveCompensation } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
} from "#/source/domain/normalization/draft-input.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";

export type TDemoJobPick = TDemoJobPayPick & {
	sourceId: TDemoSourceId;
	externalId: string;
	organization: string;
	visa: TVisaSponsorship;
	qualification: string | null;
	seenAt: Date;
	publishedAt: Date;
	deadline: Date | null;
	moderation: TDemoModeration;
};

const SPACE = " ";

export const jobTitleOf = (pick: TDemoJobPayPick): string =>
	pick.level.prefix === null
		? pick.role.title
		: `${pick.level.prefix}${SPACE}${pick.role.title}`;

export const demoJobListingOf = (pick: TDemoJobPick): TDemoListing => {
	const title = jobTitleOf(pick);
	const pay = jobPayOf(pick);
	const listingUrl = listingUrlOf(
		pick.sourceId,
		DEMO_PATH.JOBS,
		pick.externalId,
		title,
	);
	return {
		input: {
			...DRAFT_INPUT_DEFAULTS,
			type: OPPORTUNITY_TYPE.JOB,
			sourceId: pick.sourceId,
			sourceOpportunityId: pick.externalId,
			listingUrl,
			applyUrl: `${listingUrl}${DEMO_PATH.APPLY}`,
			title,
			description: jobDescriptionOf({
				organization: pick.organization,
				title,
				focus: pick.role.focus,
				duties: DEMO_DUTIES[pick.role.group],
				skills: pick.role.skills,
				years: pick.level.years,
				payLine: jobPayLineOf(pay),
			}),
			descriptionFormat: DESCRIPTION_FORMAT.HTML,
			organizationName: pick.organization,
			publishedAt: pick.publishedAt.toISOString(),
			deadline: pick.deadline?.toISOString() ?? null,
			locationText: pick.place.location,
			eligibility: parseEligibility(pick.place.eligibility),
			remoteType: pick.place.remote,
			tags: pick.role.skills,
			employmentLabels: [pick.employment.label],
			compensation: resolveCompensation(pay),
			sourceMetadata: DEMO_SOURCE_METADATA,
		},
		seenAt: pick.seenAt,
		jobExtras: {
			visaSponsorship: pick.visa,
			qualifications: pick.qualification,
			workAuthorization: pick.place.authorization,
		},
		projectExtras: null,
		moderation: pick.moderation,
	};
};
