import { ROLE } from "@app/permissions";
import type { TUserCreateInput } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { match, P } from "ts-pattern";
import { catalogsEnsure } from "#/bootstrap/catalogs.ts";
import { runtime, type TAppRuntimeServices } from "#/bootstrap/compose.ts";
import type { TAuthServiceId } from "#/auth/infrastructure/auth-service.ts";
import { env } from "#/platform/config/env.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { note } from "#/platform/db/tables/note.ts";
import { logger } from "#/platform/observability/logger.ts";
import { demoSubscriberSeed } from "#/scripts/seed-demo-subscriber.ts";
import { seedPlanFor, type TSeedPlan } from "#/scripts/seed-plan.ts";
import { userEnsure } from "#/scripts/seed-users.ts";

const EXIT_OK = 0;
const EXIT_FAILURE = 1;

const WELCOME_NOTE = {
	title: "Welcome",
	body: "This is a seeded note. Sign in as admin@test.app to see it.",
};

const adminUserFor = (password: string): TUserCreateInput => ({
	name: "Admin",
	email: "admin@test.app",
	password,
	role: ROLE.ADMIN,
});

const DEMO_SUBSCRIBER_EMAIL = "viewer@test.app";

const demoUsersFor = (password: string): readonly TUserCreateInput[] => [
	{ name: "Member", email: "member@test.app", password, role: ROLE.MEMBER },
	{ name: "Viewer", email: "viewer@test.app", password, role: ROLE.VIEWER },
];

const demoSeed = (
	adminId: string,
	password: string,
): Effect.Effect<void, never, TDbServiceId | TAuthServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const seeded = yield* Effect.forEach(demoUsersFor(password), (seedUser) =>
			userEnsure(seedUser).pipe(
				Effect.map((id): readonly [string, string] => [seedUser.email, id]),
			),
		);
		const subscriberId = A.find(
			seeded,
			([email]) => email === DEMO_SUBSCRIBER_EMAIL,
		)?.[1];

		yield* match(subscriberId)
			.with(P.nullish, () => Effect.void)
			.otherwise((id) => demoSubscriberSeed(id));
		yield* Effect.promise(() =>
			db.insert(note).values({ ...WELCOME_NOTE, authorId: adminId }),
		);
	});

const seedRun = (
	plan: TSeedPlan,
): Effect.Effect<void, never, TAppRuntimeServices> =>
	Effect.gen(function* () {
		const admin = adminUserFor(plan.password);
		const adminId = yield* userEnsure(admin);
		const catalogs = yield* catalogsEnsure().pipe(Effect.orDie);
		logger.info(catalogs, "catalogs ensured");
		yield* match(plan.demoData)
			.with(true, () => demoSeed(adminId, plan.password))
			.otherwise(() => Effect.void);

		const seeded = match(plan.demoData)
			.with(true, () => [admin, ...demoUsersFor(plan.password)])
			.otherwise(() => [admin]);

		logger.info(
			{
				users: A.map(seeded, (seedUser) => ({
					email: seedUser.email,
					role: seedUser.role,
				})),
				demoData: plan.demoData,
			},
			"seeded users",
		);
	});

await match(seedPlanFor(env))
	.with(P.nullish, (): Promise<void> => {
		logger.error(
			{ env: env.NODE_ENV },
			"seed refused: SEED_PASSWORD is required to seed a production database",
		);
		process.exit(EXIT_FAILURE);
	})
	.otherwise((plan): Promise<void> => runtime.runPromise(seedRun(plan)));

process.exit(EXIT_OK);
