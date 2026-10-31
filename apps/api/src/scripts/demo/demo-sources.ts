import {
	ACCESS_METHOD,
	OPPORTUNITY_TYPE,
	SOURCE_CATEGORY,
	SOURCE_HEALTH,
	SOURCE_STATUS,
	type TOpportunityType,
	type TSourceCategory,
	type TSourceHealth,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import {
	SOURCE_DEFAULT,
	source,
	sourceRun,
} from "#/platform/db/tables/source.ts";
import {
	DEMO_PATH,
	DEMO_SEED,
	DEMO_SOURCE_HOST,
	DEMO_SOURCE_ID,
	type TDemoSourceId,
} from "#/scripts/demo/demo-constants.ts";
import { demoRandomCreate } from "#/scripts/demo/demo-random.ts";
import { demoRunHistoryOf } from "#/scripts/demo/demo-source-runs.ts";

type TSourceInsert = typeof source.$inferInsert;

type TDemoSourceSpec = {
	row: TSourceInsert;
	health: TSourceHealth;
};

const DEMO_ADAPTER = "demo";
const DEMO_ATTRIBUTION =
	"Sample listings generated for local testing. None of them are real opportunities.";
const TERMS_PATH = "/terms";
const PATH_SEPARATOR = "/";

const rowOf = (
	id: TDemoSourceId,
	name: string,
	category: TSourceCategory,
	opportunityTypes: TOpportunityType[],
	section: string,
): TSourceInsert => ({
	id,
	name,
	category,
	opportunityTypes,
	websiteUrl: DEMO_SOURCE_HOST[id],
	listingUrl: `${DEMO_SOURCE_HOST[id]}${PATH_SEPARATOR}${section}`,
	termsUrl: `${DEMO_SOURCE_HOST[id]}${TERMS_PATH}`,
	accessMethod: ACCESS_METHOD.MANUAL,
	adapter: DEMO_ADAPTER,
	attribution: DEMO_ATTRIBUTION,
	enabled: false,
	status: SOURCE_STATUS.ACTIVE,
});

const DEMO_SOURCES: readonly TDemoSourceSpec[] = [
	{
		row: rowOf(
			DEMO_SOURCE_ID.CAREERS,
			"Demo Careers Hub",
			SOURCE_CATEGORY.JOB_PORTAL,
			[OPPORTUNITY_TYPE.JOB],
			DEMO_PATH.JOBS,
		),
		health: SOURCE_HEALTH.HEALTHY,
	},
	{
		row: rowOf(
			DEMO_SOURCE_ID.REMOTE,
			"Demo Remote Collective",
			SOURCE_CATEGORY.SPECIALIST_BOARD,
			[OPPORTUNITY_TYPE.JOB, OPPORTUNITY_TYPE.FREELANCE_PROJECT],
			DEMO_PATH.JOBS,
		),
		health: SOURCE_HEALTH.DEGRADED,
	},
	{
		row: rowOf(
			DEMO_SOURCE_ID.GIGS,
			"Demo Gig Market",
			SOURCE_CATEGORY.FREELANCE_MARKETPLACE,
			[OPPORTUNITY_TYPE.FREELANCE_PROJECT],
			DEMO_PATH.PROJECTS,
		),
		health: SOURCE_HEALTH.FAILING,
	},
];

export const demoSourcesCreate = (
	now: Date,
): Effect.Effect<number, never, TDbServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const rng = demoRandomCreate(DEMO_SEED);
		const runCounts = yield* Effect.forEach(DEMO_SOURCES, (spec) =>
			Effect.promise(async (): Promise<number> => {
				const history = demoRunHistoryOf(
					rng,
					spec.row.id,
					spec.health,
					SOURCE_DEFAULT.FAILURE_THRESHOLD,
					now,
				);
				await db.insert(source).values({ ...spec.row, ...history.state });
				await db.insert(sourceRun).values([...history.runs]);
				return history.runs.length;
			}),
		);
		return A.reduce(runCounts, 0, (total, runs): number => total + runs);
	});
