import type { ChildProcess } from "node:child_process";
import { afterAll, describe, expect, it } from "vitest";
import {
	API_SPAWN_TEST_TIMEOUT_MS,
	apiLivenessWait,
	apiSpawn,
	processTreeKill,
} from "../support/process-control.ts";
import { apiEnv } from "../support/services.ts";

const OUTAGE_PORT = 3111;
const UNREACHABLE_REDIS = "redis://127.0.0.1:6399";
const LIVENESS = `http://127.0.0.1:${OUTAGE_PORT}/healthz`;
const READINESS = `http://127.0.0.1:${OUTAGE_PORT}/ready`;

let apiProcess: ChildProcess | undefined;

afterAll((): void => {
	const pid = apiProcess?.pid;

	if (pid !== undefined) {
		processTreeKill(pid);
	}
});

describe("readiness under a dependency outage", () => {
	it(
		"stays live but refuses traffic, naming the dependency that is down",
		async (): Promise<void> => {
			apiProcess = apiSpawn(
				apiEnv({
					PORT: String(OUTAGE_PORT),
					REDIS_URL: UNREACHABLE_REDIS,
					BETTER_AUTH_URL: `http://127.0.0.1:${OUTAGE_PORT}`,
				}),
				"ignore",
			);

			await apiLivenessWait(LIVENESS);

			const readiness = await fetch(READINESS);
			expect(readiness.status).toBe(503);

			const body = (await readiness.json()) as {
				status: string;
				dependencies: { name: string; status: string }[];
			};

			expect(body.status).toBe("not-ready");
			expect(body.dependencies).toContainEqual({
				name: "cache",
				status: "down",
			});
			expect(body.dependencies).toContainEqual({
				name: "database",
				status: "up",
			});
		},
		API_SPAWN_TEST_TIMEOUT_MS,
	);
});
