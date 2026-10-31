import { A } from "@mobily/ts-belt";
import { demoArrivalListingsOf } from "#/scripts/demo/demo-arrival-listings.ts";
import {
	DEMO_EXTERNAL_PREFIX,
	DEMO_MODERATION,
	DEMO_MS,
	DEMO_SOURCE_ID,
	DEMO_VOLUME,
} from "#/scripts/demo/demo-constants.ts";
import {
	demoJobListingOf,
	type TDemoJobPick,
} from "#/scripts/demo/demo-job-listing.ts";
import type { TDemoListing } from "#/scripts/demo/demo-listing.ts";
import { DEMO_PICK_RULE, isEvery } from "#/scripts/demo/demo-pick-rules.ts";
import { jobPickOf, projectPickOf } from "#/scripts/demo/demo-picks.ts";
import {
	demoProjectListingOf,
	type TDemoProjectPick,
} from "#/scripts/demo/demo-project-listing.ts";
import {
	demoRandomCreate,
	type TDemoRandom,
} from "#/scripts/demo/demo-random.ts";

const twinPicksOf = (
	rng: TDemoRandom,
	picks: readonly TDemoJobPick[],
	now: Date,
): readonly TDemoJobPick[] =>
	A.map(
		A.filterWithIndex(
			picks,
			(index, pick): boolean =>
				isEvery(index, DEMO_PICK_RULE.TWIN) &&
				pick.moderation === DEMO_MODERATION.NONE &&
				pick.seenAt.getTime() <
					now.getTime() - DEMO_PICK_RULE.TWIN_MAX_MS - DEMO_MS.HOUR,
		),
		(pick): TDemoJobPick => ({
			...pick,
			sourceId: DEMO_SOURCE_ID.REMOTE,
			externalId: `${DEMO_EXTERNAL_PREFIX.TWIN}${pick.externalId}`,
			seenAt: new Date(
				pick.seenAt.getTime() +
					rng.int(DEMO_PICK_RULE.TWIN_MIN_MS, DEMO_PICK_RULE.TWIN_MAX_MS),
			),
		}),
	);

const TARGETED = {
	COPIES: 5,
	GAP_MS: 3 * DEMO_MS.DAY,
	JITTER_MIN_MS: DEMO_MS.HOUR,
	JITTER_MAX_MS: 20 * DEMO_MS.HOUR,
} as const;

const ID_SEPARATOR = "-";

const targetedListingsOf = (
	rng: TDemoRandom,
	now: Date,
): readonly TDemoListing[] =>
	A.flat(
		A.makeWithIndex(TARGETED.COPIES, (copy): readonly TDemoListing[] =>
			demoArrivalListingsOf(
				rng,
				`${DEMO_EXTERNAL_PREFIX.TARGET}${copy}${ID_SEPARATOR}`,
				new Date(
					now.getTime() -
						copy * TARGETED.GAP_MS -
						rng.int(TARGETED.JITTER_MIN_MS, TARGETED.JITTER_MAX_MS),
				),
				now,
			),
		),
	);

export const demoListingsBuild = (
	seed: number,
	now: Date,
): readonly TDemoListing[] => {
	const rng = demoRandomCreate(seed);
	const careerJobs = A.makeWithIndex(
		DEMO_VOLUME.CAREERS_JOBS,
		(index): TDemoJobPick => jobPickOf(rng, DEMO_SOURCE_ID.CAREERS, index, now),
	);
	const remoteJobs = A.makeWithIndex(
		DEMO_VOLUME.REMOTE_JOBS,
		(index): TDemoJobPick => jobPickOf(rng, DEMO_SOURCE_ID.REMOTE, index, now),
	);
	const gigProjects = A.makeWithIndex(
		DEMO_VOLUME.GIG_PROJECTS,
		(index): TDemoProjectPick =>
			projectPickOf(rng, DEMO_SOURCE_ID.GIGS, index, now),
	);
	const remoteProjects = A.makeWithIndex(
		DEMO_VOLUME.REMOTE_PROJECTS,
		(index): TDemoProjectPick =>
			projectPickOf(rng, DEMO_SOURCE_ID.REMOTE, index, now),
	);
	const twins = twinPicksOf(rng, careerJobs, now);
	return [
		...A.map([...careerJobs, ...remoteJobs, ...twins], demoJobListingOf),
		...A.map([...gigProjects, ...remoteProjects], demoProjectListingOf),
		...targetedListingsOf(rng, now),
	];
};
