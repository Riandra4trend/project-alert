import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import type { TAppRuntimeServices } from "#/bootstrap/compose.ts";
import { demoAlertsCreate } from "#/scripts/demo/demo-alerts.ts";
import { DEMO_SEED } from "#/scripts/demo/demo-constants.ts";
import {
	demoListingsIngest,
	type TDemoIngestOutcome,
} from "#/scripts/demo/demo-ingest.ts";
import { demoListingsBuild } from "#/scripts/demo/demo-listings.ts";
import { demoMatchesCreate } from "#/scripts/demo/demo-matches.ts";
import { demoPeopleCreate } from "#/scripts/demo/demo-people.ts";
import {
	demoReset,
	type TDemoResetOutcome,
} from "#/scripts/demo/demo-reset.ts";
import { demoSavedCreate } from "#/scripts/demo/demo-saved.ts";
import { demoSourcesCreate } from "#/scripts/demo/demo-sources.ts";

export type TDemoSeedReport = {
	removed: TDemoResetOutcome;
	sourceRuns: number;
	listings: TDemoIngestOutcome;
	people: readonly string[];
	matches: number;
	notifications: number;
	saved: number;
};

export const demoSeed = (
	password: string,
	now: Date,
): Effect.Effect<TDemoSeedReport, never, TAppRuntimeServices> =>
	Effect.gen(function* () {
		const removed = yield* demoReset();
		const sourceRuns = yield* demoSourcesCreate(now);
		const listings = yield* demoListingsIngest(
			demoListingsBuild(DEMO_SEED, now),
			now,
		);
		const people = yield* demoPeopleCreate(password, now);
		const matches = yield* demoMatchesCreate(people, now);
		const notifications = yield* demoAlertsCreate(people, now);
		const saved = yield* demoSavedCreate(people, now);
		return {
			removed,
			sourceRuns,
			listings,
			people: A.map(people, (person): string => person.persona.email),
			matches,
			notifications,
			saved,
		};
	});
