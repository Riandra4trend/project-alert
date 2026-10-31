import { A } from "@mobily/ts-belt";
import { inArray } from "drizzle-orm";
import { Effect } from "effect";
import { match } from "ts-pattern";
import {
	OpportunityIngest,
	type TOpportunityIngestId,
} from "#/opportunity/index.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { source } from "#/platform/db/tables/source.ts";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { demoArrivalListingsOf } from "#/scripts/demo/demo-arrival-listings.ts";
import {
	DEMO_BATCH_KEY,
	DEMO_EXTERNAL_PREFIX,
	DEMO_SOURCE_IDS,
} from "#/scripts/demo/demo-constants.ts";
import { demoDraftOf, type TDemoListing } from "#/scripts/demo/demo-listing.ts";
import { demoRandomCreate } from "#/scripts/demo/demo-random.ts";
import { presentOnly } from "#/source/domain/normalization/present.ts";

export type TDemoArrivalOutcome = {
	created: number;
	queued: number;
	missingSources: boolean;
};

const ID_SEPARATOR = "-";
const KEY_SEPARATOR = ":";

const listingsOf = (now: Date): readonly TDemoListing[] =>
	demoArrivalListingsOf(
		demoRandomCreate(now.getTime()),
		`${DEMO_EXTERNAL_PREFIX.ARRIVAL}${now.getTime()}${ID_SEPARATOR}`,
		now,
		now,
	);

type TArrivalServices =
	| TDbServiceId
	| TOpportunityIngestId
	| TJobQueueServiceId;

const MISSING_SOURCES: TDemoArrivalOutcome = {
	created: 0,
	queued: 0,
	missingSources: true,
};

const arrivalsIngest = (
	now: Date,
): Effect.Effect<TDemoArrivalOutcome, never, TArrivalServices> =>
	Effect.gen(function* () {
		const drafts = presentOnly(
			A.map(listingsOf(now), (listing) => demoDraftOf(listing, now)),
		);
		const outcome = yield* (yield* OpportunityIngest)
			.upsertBatch(drafts, now)
			.pipe(Effect.orDie);
		yield* (yield* JobQueueService)
			.publish(QUEUE_NAME.OPPORTUNITY_MATCH, {
				opportunityIds: outcome.matchableIds,
				batchKey: `${DEMO_BATCH_KEY}${KEY_SEPARATOR}${now.toISOString()}`,
			})
			.pipe(Effect.orDie);
		return {
			created: outcome.created,
			queued: outcome.matchableIds.length,
			missingSources: false,
		};
	});

export const demoArrivalsPublish = (
	now: Date,
): Effect.Effect<TDemoArrivalOutcome, never, TArrivalServices> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const present = yield* Effect.promise(() =>
			db
				.select({ id: source.id })
				.from(source)
				.where(inArray(source.id, [...DEMO_SOURCE_IDS])),
		);
		return yield* match(present.length < DEMO_SOURCE_IDS.length)
			.with(true, () => Effect.succeed(MISSING_SOURCES))
			.otherwise(() => arrivalsIngest(now));
	});
