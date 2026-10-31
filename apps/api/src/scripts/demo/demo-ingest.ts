import { MATCH_STATUS, OPPORTUNITY_STATUS } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { and, eq, inArray, type SQL } from "drizzle-orm";
import { Effect } from "effect";
import {
	OpportunityIngest,
	type TOpportunityIngestId,
} from "#/opportunity/index.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import {
	DEMO_MODERATION,
	DEMO_MS,
	DEMO_SOURCE_IDS,
	type TDemoModeration,
} from "#/scripts/demo/demo-constants.ts";
import { demoDraftOf, type TDemoListing } from "#/scripts/demo/demo-listing.ts";

export type TDemoIngestOutcome = {
	listings: number;
	created: number;
	invalid: number;
	hidden: number;
	closed: number;
};

const NOT_INGESTED = -1;

const listingWhere = (listing: TDemoListing): SQL | undefined =>
	and(
		eq(opportunity.sourceId, listing.input.sourceId),
		eq(opportunity.sourceOpportunityId, listing.input.sourceOpportunityId),
	);

const demoWhere = (): SQL =>
	inArray(opportunity.sourceId, [...DEMO_SOURCE_IDS]);

const moderatedOf = (
	listings: readonly TDemoListing[],
	moderation: TDemoModeration,
): readonly TDemoListing[] =>
	A.filter(listings, (listing): boolean => listing.moderation === moderation);

const moderatedAt = (listing: TDemoListing, now: Date): Date =>
	new Date(Math.min(listing.seenAt.getTime() + DEMO_MS.DAY, now.getTime()));

export const demoListingsIngest = (
	listings: readonly TDemoListing[],
	now: Date,
): Effect.Effect<
	TDemoIngestOutcome,
	never,
	TOpportunityIngestId | TDbServiceId
> =>
	Effect.gen(function* () {
		const ingest = yield* OpportunityIngest;
		const { db } = yield* DbService;
		const ordered = A.sortBy(listings, (listing): number =>
			listing.seenAt.getTime(),
		);
		const created = yield* Effect.forEach(ordered, (listing) => {
			const draft = demoDraftOf(listing, now);
			return draft === null
				? Effect.succeed(NOT_INGESTED)
				: ingest
						.upsertBatch([draft], listing.seenAt)
						.pipe(Effect.map((outcome): number => outcome.created));
		}).pipe(Effect.orDie);
		const hidden = moderatedOf(ordered, DEMO_MODERATION.HIDE);
		const closed = moderatedOf(ordered, DEMO_MODERATION.CLOSE);

		yield* Effect.promise(() =>
			db
				.update(opportunity)
				.set({ lastSeenAt: now, lastVerifiedAt: now })
				.where(
					and(demoWhere(), eq(opportunity.status, OPPORTUNITY_STATUS.ACTIVE)),
				),
		);
		yield* Effect.forEach(hidden, (listing) =>
			Effect.promise(() =>
				db
					.update(opportunity)
					.set({ hiddenAt: moderatedAt(listing, now) })
					.where(listingWhere(listing)),
			),
		);
		yield* Effect.forEach(closed, (listing) =>
			Effect.promise(() =>
				db
					.update(opportunity)
					.set({
						status: OPPORTUNITY_STATUS.CLOSED,
						statusChangedAt: moderatedAt(listing, now),
					})
					.where(listingWhere(listing)),
			),
		);
		yield* Effect.promise(() =>
			db
				.update(opportunity)
				.set({ matchStatus: MATCH_STATUS.DONE })
				.where(
					and(demoWhere(), eq(opportunity.matchStatus, MATCH_STATUS.PENDING)),
				),
		);

		return {
			listings: ordered.length,
			created: A.reduce(
				A.filter(created, (count): boolean => count > 0),
				0,
				(total, count): number => total + count,
			),
			invalid: A.filter(created, (count): boolean => count === NOT_INGESTED)
				.length,
			hidden: hidden.length,
			closed: closed.length,
		};
	});
