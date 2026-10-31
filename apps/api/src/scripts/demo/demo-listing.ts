import type {
	TJobDraft,
	TOpportunityDraft,
	TProjectDraft,
} from "#/opportunity/index.ts";
import {
	DEMO_SOURCE_HOST,
	type TDemoModeration,
	type TDemoSourceId,
} from "#/scripts/demo/demo-constants.ts";
import { buildDraft } from "#/source/domain/normalization/draft-builder.ts";
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";

export type TDemoJobExtras = Pick<
	TJobDraft,
	"visaSponsorship" | "qualifications" | "workAuthorization"
>;

export type TDemoProjectExtras = Pick<
	TProjectDraft,
	| "estimatedDuration"
	| "deliverables"
	| "clientCountry"
	| "clientRating"
	| "clientVerified"
	| "proposalDeadline"
	| "engagementType"
>;

export type TDemoListing = {
	input: TDraftInput;
	seenAt: Date;
	jobExtras: TDemoJobExtras | null;
	projectExtras: TDemoProjectExtras | null;
	moderation: TDemoModeration;
};

const NON_SLUG = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-+|-+$/g;
const DASH = "-";
const EMPTY = "";
const PATH_SEPARATOR = "/";

export const slugOf = (title: string): string =>
	title.toLowerCase().replace(NON_SLUG, DASH).replace(EDGE_DASHES, EMPTY);

export const listingUrlOf = (
	sourceId: TDemoSourceId,
	section: string,
	externalId: string,
	title: string,
): string =>
	`${DEMO_SOURCE_HOST[sourceId]}${PATH_SEPARATOR}${section}${PATH_SEPARATOR}${externalId}${DASH}${slugOf(title)}`;

export const roundTo = (value: number, step: number): number =>
	Math.round(value / step) * step;

export const demoDraftOf = (
	listing: TDemoListing,
	now: Date,
): TOpportunityDraft | null => {
	const draft = buildDraft(listing.input, now);
	return draft === null
		? null
		: {
				...draft,
				job:
					draft.job === null || listing.jobExtras === null
						? draft.job
						: { ...draft.job, ...listing.jobExtras },
				project:
					draft.project === null || listing.projectExtras === null
						? draft.project
						: { ...draft.project, ...listing.projectExtras },
			};
};
