import { MATCH_STATUS, type TOpportunityType } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	and,
	arrayContains,
	arrayOverlaps,
	asc,
	eq,
	gt,
	gte,
	inArray,
	lt,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	MatchCandidateRepo,
	type TMatchCandidateRepo,
} from "#/matching/domain/match-candidates.ts";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import {
	JOB_JOIN,
	MATCH_OPPORTUNITY_COLUMNS,
	MATCHABLE_WHERE,
	PROJECT_JOIN,
	type TProfileRow,
	toMatchProfile,
} from "#/matching/infrastructure/match-candidate-rows.ts";
import type { TDb } from "#/platform/db/client.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { careerProfile } from "#/platform/db/tables/career-profile.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

const HAS_KEYWORDS: SQL = sql`cardinality(${careerProfile.keywords}) > 0`;
const TSQUERY_OR: SQL = sql` || `;

const opportunitiesWhere = async (
	db: TDb,
	where: SQL | undefined,
	limit?: number,
): Promise<readonly TMatchOpportunity[]> => {
	const query = dbActive(db)
		.select(MATCH_OPPORTUNITY_COLUMNS)
		.from(opportunity)
		.leftJoin(opportunityJob, JOB_JOIN)
		.leftJoin(opportunityProject, PROJECT_JOIN)
		.where(and(MATCHABLE_WHERE, where))
		.orderBy(asc(opportunity.id));
	return limit === undefined ? query : query.limit(limit);
};

const profilesOfType = (
	db: TDb,
	type: TOpportunityType,
	opportunities: readonly TMatchOpportunity[],
): Promise<TProfileRow[]> => {
	const skills = A.uniq(
		A.flat(A.map(opportunities, (found): readonly string[] => found.skills)),
	);
	return dbActive(db)
		.select()
		.from(careerProfile)
		.where(
			and(
				arrayContains(careerProfile.opportunityTypes, [type]),
				A.isEmpty(skills)
					? HAS_KEYWORDS
					: or(arrayOverlaps(careerProfile.skills, [...skills]), HAS_KEYWORDS),
			),
		);
};

const textMatchOf = (profile: TMatchProfile): SQL | undefined =>
	A.isEmpty(profile.preferences.keywords)
		? undefined
		: sql`${opportunity.searchVector} @@ (${sql.join(
				[
					...A.map(
						profile.preferences.keywords,
						(keyword): SQL => sql`plainto_tsquery('english', ${keyword})`,
					),
				],
				TSQUERY_OR,
			)})`;

const skillMatchOf = (profile: TMatchProfile): SQL | undefined =>
	A.isEmpty(profile.skills)
		? undefined
		: arrayOverlaps(opportunity.skills, [...profile.skills]);

export const matchCandidateRepoLayer = Layer.effect(
	MatchCandidateRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const attempt = <A>(run: () => Promise<A>): Effect.Effect<A, EDatabase> =>
			Effect.tryPromise({
				try: run,
				catch: (cause) => new EDatabase({ cause }),
			});

		const opportunitiesByIds: TMatchCandidateRepo["opportunitiesByIds"] = (
			ids,
		) =>
			attempt(() => opportunitiesWhere(db, inArray(opportunity.id, [...ids])));

		const profilesFor: TMatchCandidateRepo["profilesFor"] = (opportunities) =>
			attempt(async () => {
				const byType = A.groupBy(
					opportunities,
					(found): TOpportunityType => found.type,
				);
				const types = A.uniq(
					A.map(opportunities, (found): TOpportunityType => found.type),
				);
				const groups = await Promise.all(
					A.map(
						types,
						(type): Promise<TProfileRow[]> =>
							profilesOfType(db, type, byType[type] ?? []),
					),
				);
				return A.map(
					A.uniqBy(A.flat(groups), (row): string => row.userId),
					toMatchProfile,
				);
			});

		const pendingIds: TMatchCandidateRepo["pendingIds"] = (
			updatedBefore,
			limit,
		) =>
			attempt(async () => {
				const rows = await dbActive(db)
					.select({ id: opportunity.id })
					.from(opportunity)
					.where(
						and(
							eq(opportunity.matchStatus, MATCH_STATUS.PENDING),
							lt(opportunity.updatedAt, updatedBefore),
						),
					)
					.orderBy(asc(opportunity.updatedAt))
					.limit(limit);
				return A.map(rows, (row): string => row.id);
			});

		const profileOf: TMatchCandidateRepo["profileOf"] = (userId) =>
			attempt(async () => {
				const [row] = await dbActive(db)
					.select()
					.from(careerProfile)
					.where(eq(careerProfile.userId, userId))
					.limit(1);
				return row === undefined ? null : toMatchProfile(row);
			});

		const recentFor: TMatchCandidateRepo["recentFor"] = (profile, page) => {
			const relevance = or(skillMatchOf(profile), textMatchOf(profile));
			return relevance === undefined
				? Effect.succeed([])
				: attempt(() =>
						opportunitiesWhere(
							db,
							and(
								inArray(opportunity.type, [...profile.opportunityTypes]),
								gte(opportunity.firstSeenAt, page.since),
								page.afterId === null
									? undefined
									: gt(opportunity.id, page.afterId),
								relevance,
							),
							page.limit,
						),
					);
		};

		return MatchCandidateRepo.of({
			opportunitiesByIds,
			profilesFor,
			pendingIds,
			profileOf,
			recentFor,
		});
	}),
);
