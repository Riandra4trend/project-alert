import { VISA_SPONSORSHIP } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	DEMO_ARRIVAL_CLIENT_PLACE,
	DEMO_ARRIVAL_EMPLOYMENT,
	DEMO_ARRIVAL_JOBS,
	DEMO_ARRIVAL_PROJECTS,
} from "#/scripts/demo/demo-arrival-specs.ts";
import { DEMO_MODERATION, DEMO_MS } from "#/scripts/demo/demo-constants.ts";
import { demoJobListingOf } from "#/scripts/demo/demo-job-listing.ts";
import {
	DEMO_PAY_KIND,
	DEMO_UNPARSED_PAY,
} from "#/scripts/demo/demo-job-terms.ts";
import type { TDemoListing } from "#/scripts/demo/demo-listing.ts";
import {
	DEMO_CLIENTS,
	DEMO_EMPLOYERS,
} from "#/scripts/demo/demo-organizations.ts";
import { demoProjectListingOf } from "#/scripts/demo/demo-project-listing.ts";
import type { TDemoRandom } from "#/scripts/demo/demo-random.ts";

const PUBLISH_LAG_MS = 10 * DEMO_MS.MINUTE;
const PROPOSAL_WINDOW_MS = 7 * DEMO_MS.DAY;
const CLIENT_RATING = 4.8;
const NO_BIDS = 0;

export const demoArrivalListingsOf = (
	rng: TDemoRandom,
	idPrefix: string,
	seenAt: Date,
	now: Date,
): readonly TDemoListing[] => {
	const publishedAt = new Date(seenAt.getTime() - PUBLISH_LAG_MS);
	const jobs = A.mapWithIndex(
		DEMO_ARRIVAL_JOBS,
		(index, spec): TDemoListing =>
			demoJobListingOf({
				...spec,
				externalId: `${idPrefix}${index}`,
				organization: rng.pick(DEMO_EMPLOYERS),
				employment: DEMO_ARRIVAL_EMPLOYMENT,
				payKind: DEMO_PAY_KIND.KNOWN,
				unparsedPay: rng.pick(DEMO_UNPARSED_PAY),
				visa: VISA_SPONSORSHIP.UNKNOWN,
				qualification: null,
				seenAt,
				publishedAt,
				deadline: null,
				moderation: DEMO_MODERATION.NONE,
			}),
	);
	const projects = A.mapWithIndex(
		DEMO_ARRIVAL_PROJECTS,
		(index, spec): TDemoListing =>
			demoProjectListingOf({
				...spec,
				externalId: `${idPrefix}${DEMO_ARRIVAL_JOBS.length + index}`,
				client: rng.pick(DEMO_CLIENTS),
				place: DEMO_ARRIVAL_CLIENT_PLACE,
				seenAt,
				publishedAt,
				proposalDeadline: new Date(now.getTime() + PROPOSAL_WINDOW_MS),
				rating: CLIENT_RATING,
				verified: true,
				bids: NO_BIDS,
				moderation: DEMO_MODERATION.NONE,
			}),
	);
	return [...jobs, ...projects];
};
