import { MATCH_STATUS, OPPORTUNITY_TYPE } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { and, count, eq, gte, inArray, type SQL, sql } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	MatchRepo,
	type TMatchCreated,
	type TMatchInsert,
	type TMatchRepo,
} from "#/matching/domain/match-repository.ts";
import {
	matchListQuery,
	OPPORTUNITY_JOIN,
	ownVisibleMatchesWhere,
} from "#/matching/infrastructure/match-list-query.ts";
import type { TDb } from "#/platform/db/client.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { opportunityMatch } from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

const INSERT_CHUNK = 500;
const NO_CREATED: readonly TMatchCreated[] = [];

const countWhere = (condition: SQL): SQL<number> =>
	sql<number>`count(*) filter (where ${condition})`.mapWith(Number);

const insertChunk = (
	db: TDb,
	rows: readonly TMatchInsert[],
): Promise<TMatchCreated[]> =>
	dbActive(db)
		.insert(opportunityMatch)
		.values([
			...A.map(rows, (row): typeof opportunityMatch.$inferInsert => ({
				userId: row.userId,
				opportunityId: row.opportunityId,
				score: row.score,
				reasons: [...row.reasons],
				missingSkills: [...row.missingSkills],
				scoringVersion: row.scoringVersion,
			})),
		])
		.onConflictDoNothing({
			target: [opportunityMatch.userId, opportunityMatch.opportunityId],
		})
		.returning({
			id: opportunityMatch.id,
			userId: opportunityMatch.userId,
			opportunityId: opportunityMatch.opportunityId,
			score: opportunityMatch.score,
		});

export const matchRepoLayer = Layer.effect(
	MatchRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const attempt = <A>(run: () => Promise<A>): Effect.Effect<A, EDatabase> =>
			Effect.tryPromise({
				try: run,
				catch: (cause): EDatabase => new EDatabase({ cause }),
			});

		const insertMany: TMatchRepo["insertMany"] = (rows) =>
			A.isEmpty(rows)
				? Effect.succeed(NO_CREATED)
				: attempt(() =>
						A.reduce(
							A.splitEvery(rows, INSERT_CHUNK),
							Promise.resolve(NO_CREATED),
							async (done, chunk): Promise<readonly TMatchCreated[]> => [
								...(await done),
								...(await insertChunk(db, chunk)),
							],
						),
					);

		const markMatched: TMatchRepo["markMatched"] = (opportunityIds) =>
			attempt(async (): Promise<void> => {
				await dbActive(db)
					.update(opportunity)
					.set({ matchStatus: MATCH_STATUS.DONE })
					.where(inArray(opportunity.id, [...opportunityIds]));
			});

		const list: TMatchRepo["list"] = (input, userId) =>
			attempt(() => matchListQuery(db, input, userId));

		const counts: TMatchRepo["counts"] = (userId, since) =>
			attempt(async () => {
				const [row] = await dbActive(db)
					.select({
						total: count(),
						last7Days: countWhere(gte(opportunityMatch.createdAt, since)),
						jobs: countWhere(eq(opportunity.type, OPPORTUNITY_TYPE.JOB)),
						projects: countWhere(
							eq(opportunity.type, OPPORTUNITY_TYPE.FREELANCE_PROJECT),
						),
					})
					.from(opportunityMatch)
					.innerJoin(opportunity, OPPORTUNITY_JOIN)
					.where(ownVisibleMatchesWhere(userId));
				return row;
			});

		const feedbackSet: TMatchRepo["feedbackSet"] = (input, userId, at) =>
			attempt(async () => {
				const [row] = await dbActive(db)
					.update(opportunityMatch)
					.set({
						feedback: input.feedback,
						feedbackAt: input.feedback === null ? null : at,
					})
					.where(
						and(
							eq(opportunityMatch.id, input.id),
							eq(opportunityMatch.userId, userId),
						),
					)
					.returning({
						id: opportunityMatch.id,
						feedback: opportunityMatch.feedback,
					});
				return row ?? null;
			});

		return MatchRepo.of({
			insertMany,
			markMatched,
			list,
			counts,
			feedbackSet,
		});
	}),
);
