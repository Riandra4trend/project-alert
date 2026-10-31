import { D } from "@mobily/ts-belt";
import { Effect } from "effect";
import { match } from "ts-pattern";
import { catalogsEnsure } from "#/bootstrap/catalogs.ts";
import { runtime } from "#/bootstrap/compose.ts";
import { env } from "#/platform/config/env.ts";
import { NODE_ENV } from "#/platform/config/env-schema.ts";
import { logger } from "#/platform/observability/logger.ts";
import { demoArrivalsPublish } from "#/scripts/demo/demo-arrivals.ts";
import { DEMO_COMMAND } from "#/scripts/demo/demo-constants.ts";
import { demoReset } from "#/scripts/demo/demo-reset.ts";
import { demoSeed } from "#/scripts/demo/demo-seed.ts";
import { SEED_PASSWORD_DEFAULT, seedPlanFor } from "#/scripts/seed-plan.ts";

const EXIT_OK = 0;
const EXIT_FAILURE = 1;
const COMMAND_INDEX = 2;

const seedRun = (): Promise<number> =>
	runtime.runPromise(
		Effect.gen(function* () {
			yield* catalogsEnsure().pipe(Effect.orDie);
			const password = seedPlanFor(env)?.password ?? SEED_PASSWORD_DEFAULT;
			const report = yield* demoSeed(password, new Date());
			logger.info(report, "demo data ready");
			return EXIT_OK;
		}),
	);

const arrivalsRun = (): Promise<number> =>
	runtime.runPromise(
		demoArrivalsPublish(new Date()).pipe(
			Effect.map((outcome): number =>
				match(outcome.missingSources)
					.with(true, (): number => {
						logger.error(
							{ command: DEMO_COMMAND.SEED },
							"demo sources are missing, run the demo seed first",
						);
						return EXIT_FAILURE;
					})
					.otherwise((): number => {
						logger.info(outcome, "demo arrivals published");
						return EXIT_OK;
					}),
			),
		),
	);

const resetRun = (): Promise<number> =>
	runtime.runPromise(
		demoReset().pipe(
			Effect.map((outcome): number => {
				logger.info(outcome, "demo data removed");
				return EXIT_OK;
			}),
		),
	);

const commandRun = (command: string): Promise<number> =>
	match(command)
		.with(DEMO_COMMAND.SEED, seedRun)
		.with(DEMO_COMMAND.ARRIVALS, arrivalsRun)
		.with(DEMO_COMMAND.RESET, resetRun)
		.otherwise((unknown): Promise<number> => {
			logger.error(
				{ command: unknown, commands: D.values(DEMO_COMMAND) },
				"unknown demo command",
			);
			return Promise.resolve(EXIT_FAILURE);
		});

const exitCode = await match(env.NODE_ENV)
	.with(NODE_ENV.PRODUCTION, (): Promise<number> => {
		logger.error(
			{ env: env.NODE_ENV },
			"demo data refused: it must never be written to a production database",
		);
		return Promise.resolve(EXIT_FAILURE);
	})
	.otherwise(
		(): Promise<number> =>
			commandRun(process.argv[COMMAND_INDEX] ?? DEMO_COMMAND.SEED),
	);

process.exit(exitCode);
