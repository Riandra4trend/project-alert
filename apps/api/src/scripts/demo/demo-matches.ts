import { MATCH_FEEDBACK, type TMatchFeedback } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { Effect } from "effect";
import type { TAppRuntimeServices } from "#/bootstrap/compose.ts";
import { matchingModule } from "#/matching/index.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { careerProfile } from "#/platform/db/tables/career-profile.ts";
import { opportunityMatch } from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { DEMO_MS, DEMO_SOURCE_IDS } from "#/scripts/demo/demo-constants.ts";
import type { TDemoPerson } from "#/scripts/demo/demo-people.ts";

const MATCH_DELAY_MINUTES = 4;
const RELEVANT_COUNT = 3;
const FEEDBACK_COUNT = 4;

const matchedAtSql = sql`(select least(${opportunity.firstSeenAt} + make_interval(mins => ${MATCH_DELAY_MINUTES}), now()) from ${opportunity} where ${opportunity.id} = ${opportunityMatch.opportunityId})`;

const feedbackOf = (index: number): TMatchFeedback =>
	index < RELEVANT_COUNT
		? MATCH_FEEDBACK.RELEVANT
		: MATCH_FEEDBACK.NOT_RELEVANT;

const feedbackCreate = (
	person: TDemoPerson,
	now: Date,
): Effect.Effect<void, never, TDbServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const top = yield* Effect.promise(() =>
			db
				.select({ id: opportunityMatch.id })
				.from(opportunityMatch)
				.where(eq(opportunityMatch.userId, person.userId))
				.orderBy(desc(opportunityMatch.score))
				.limit(FEEDBACK_COUNT),
		);
		yield* Effect.forEach(top, (row, index) =>
			Effect.promise(() =>
				db
					.update(opportunityMatch)
					.set({
						feedback: feedbackOf(index),
						feedbackAt: new Date(now.getTime() - DEMO_MS.DAY),
					})
					.where(eq(opportunityMatch.id, row.id)),
			),
		);
	});

export const demoMatchesCreate = (
	people: readonly TDemoPerson[],
	now: Date,
): Effect.Effect<number, never, TAppRuntimeServices> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const owners = yield* Effect.promise(() =>
			db.select({ userId: careerProfile.userId }).from(careerProfile),
		);
		const created = yield* Effect.forEach(owners, (owner) =>
			matchingModule
				.matchBackfill({
					userId: owner.userId,
					requestedAt: now.toISOString(),
				})
				.pipe(
					Effect.map((outcome): number => outcome.created),
					Effect.orDie,
				),
		);
		yield* Effect.promise(() =>
			db
				.update(opportunityMatch)
				.set({ createdAt: matchedAtSql })
				.where(
					inArray(
						opportunityMatch.opportunityId,
						db
							.select({ id: opportunity.id })
							.from(opportunity)
							.where(inArray(opportunity.sourceId, [...DEMO_SOURCE_IDS])),
					),
				),
		);
		yield* Effect.forEach(
			A.filter(people, (person): boolean => person.persona.feedback),
			(person) => feedbackCreate(person, now),
		);
		return A.reduce(created, 0, (total, count): number => total + count);
	});
