import { OPPORTUNITY_STATUS } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { and, eq, inArray, isNull, lt } from "drizzle-orm";
import { Effect } from "effect";
import { match } from "ts-pattern";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { savedOpportunity, savedSearch } from "#/platform/db/tables/saved.ts";
import {
	DEMO_MS,
	DEMO_SEED,
	DEMO_SOURCE_IDS,
} from "#/scripts/demo/demo-constants.ts";
import type { TDemoPerson } from "#/scripts/demo/demo-people.ts";
import {
	demoRandomCreate,
	type TDemoRandom,
} from "#/scripts/demo/demo-random.ts";

type TSavedCandidate = {
	id: string;
	type: string;
	firstSeenAt: Date;
};

const SAVED = {
	VISIBLE_AFTER_MS: DEMO_MS.DAY,
	SAVED_AFTER_MIN_MS: DEMO_MS.HOUR,
	SAVED_AFTER_MAX_MS: 20 * DEMO_MS.HOUR,
	SEARCH_AGE_START_DAYS: 2,
} as const;

const savedAtOf = (
	rng: TDemoRandom,
	candidate: TSavedCandidate,
	now: Date,
): Date =>
	new Date(
		Math.min(
			candidate.firstSeenAt.getTime() +
				rng.int(SAVED.SAVED_AFTER_MIN_MS, SAVED.SAVED_AFTER_MAX_MS),
			now.getTime(),
		),
	);

const personSavedCreate = (
	rng: TDemoRandom,
	person: TDemoPerson,
	candidates: readonly TSavedCandidate[],
	now: Date,
): Effect.Effect<number, never, TDbServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const persona = person.persona;
		const picks = A.take(
			rng.shuffle(
				A.filter(candidates, (candidate): boolean =>
					A.some(
						persona.profile.opportunityTypes,
						(type): boolean => type === candidate.type,
					),
				),
			),
			persona.savedCount,
		);
		yield* match(A.isEmpty(picks))
			.with(true, () => Effect.void)
			.otherwise(() =>
				Effect.promise(() =>
					db.insert(savedOpportunity).values([
						...A.map(picks, (candidate) => ({
							userId: person.userId,
							opportunityId: candidate.id,
							createdAt: savedAtOf(rng, candidate, now),
						})),
					]),
				),
			);
		yield* match(A.isEmpty(persona.searches))
			.with(true, () => Effect.void)
			.otherwise(() =>
				Effect.promise(() =>
					db.insert(savedSearch).values([
						...A.mapWithIndex(persona.searches, (index, search) => {
							const at = new Date(
								now.getTime() -
									(SAVED.SEARCH_AGE_START_DAYS + index) * DEMO_MS.DAY,
							);
							return {
								userId: person.userId,
								name: search.name,
								filters: search.filters,
								createdAt: at,
								updatedAt: at,
							};
						}),
					]),
				),
			);
		return picks.length + persona.searches.length;
	});

export const demoSavedCreate = (
	people: readonly TDemoPerson[],
	now: Date,
): Effect.Effect<number, never, TDbServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const rng = demoRandomCreate(DEMO_SEED);
		const candidates = yield* Effect.promise(() =>
			db
				.select({
					id: opportunity.id,
					type: opportunity.type,
					firstSeenAt: opportunity.firstSeenAt,
				})
				.from(opportunity)
				.where(
					and(
						inArray(opportunity.sourceId, [...DEMO_SOURCE_IDS]),
						eq(opportunity.status, OPPORTUNITY_STATUS.ACTIVE),
						isNull(opportunity.hiddenAt),
						isNull(opportunity.duplicateOfId),
						lt(
							opportunity.firstSeenAt,
							new Date(now.getTime() - SAVED.VISIBLE_AFTER_MS),
						),
					),
				)
				.orderBy(opportunity.firstSeenAt),
		);
		const counts = yield* Effect.forEach(people, (person) =>
			personSavedCreate(rng, person, candidates, now),
		);
		return A.reduce(counts, 0, (total, count): number => total + count);
	});
