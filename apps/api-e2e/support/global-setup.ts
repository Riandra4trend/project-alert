import { type ChildProcess, execSync } from "node:child_process";
import { match, P } from "ts-pattern";

import {
	apiLivenessWait,
	apiSpawn,
	databaseRecreate,
	processTreeKill,
	REPO_ROOT,
} from "./process-control.ts";
import {
	ADMIN_DATABASE_URL,
	API_PORT,
	E2E_DATABASE_URL,
	apiEnv,
} from "./services.ts";

const HEALTH_URL = `http://127.0.0.1:${API_PORT}/healthz`;

let apiProcess: ChildProcess | undefined;

const env = apiEnv({});

export const setup = async (): Promise<void> => {
	const portServing = await fetch(HEALTH_URL)
		.then(() => true)
		.catch(() => false);
	if (portServing) {
		throw new Error(
			`Port ${API_PORT} already serves an API (a stale e2e process?); stop it before running the suite`,
		);
	}

	const dbName = new URL(E2E_DATABASE_URL).pathname.slice(1);
	await databaseRecreate(ADMIN_DATABASE_URL, dbName);

	execSync("pnpm --filter @app/api run migrate", {
		cwd: REPO_ROOT,
		env,
		stdio: "inherit",
	});

	execSync("pnpm --filter @app/api run db:seed", {
		cwd: REPO_ROOT,
		env,
		stdio: "inherit",
	});

	apiProcess = apiSpawn(env);

	await apiLivenessWait(HEALTH_URL);
};

export const teardown = (): void => {
	match(apiProcess?.pid)
		.with(P.nullish, () => undefined)
		.otherwise((pid) => processTreeKill(pid));
};
