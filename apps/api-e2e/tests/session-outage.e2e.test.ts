import type { ChildProcess } from "node:child_process";
import { afterAll, describe, expect, it } from "vitest";
import {
	API_SPAWN_TEST_TIMEOUT_MS,
	apiLivenessWait,
	apiSpawn,
	processTreeKill,
} from "../support/process-control.ts";
import { apiEnv } from "../support/services.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const OUTAGE_PORT = 3109;
const UNREACHABLE_DATABASE = "postgres://app:app@127.0.0.1:5499/app";
const LIVENESS = `http://127.0.0.1:${OUTAGE_PORT}/healthz`;
const ME = `http://127.0.0.1:${OUTAGE_PORT}/api/me`;

const HTTP_UNAUTHORIZED = 401;
const HTTP_SERVICE_UNAVAILABLE = 503;

let apiProcess: ChildProcess | undefined;

afterAll((): void => {
	const pid = apiProcess?.pid;

	if (pid !== undefined) {
		processTreeKill(pid);
	}
});

describe("session resolution under a database outage", () => {
	it(
		"answers 503 for a genuinely signed-in caller rather than reporting them signed out",
		async (): Promise<void> => {
			apiProcess = apiSpawn(
				apiEnv({
					PORT: String(OUTAGE_PORT),
					DATABASE_URL: UNREACHABLE_DATABASE,
					BETTER_AUTH_URL: `http://127.0.0.1:${OUTAGE_PORT}`,
				}),
				"ignore",
			);

			await apiLivenessWait(LIVENESS);

			const cookie = await signIn(SEED_CREDENTIALS.admin);

			const response = await fetch(ME, { headers: { cookie } });

			expect(response.status).toBe(HTTP_SERVICE_UNAVAILABLE);
			expect(response.status).not.toBe(HTTP_UNAUTHORIZED);
		},
		API_SPAWN_TEST_TIMEOUT_MS,
	);

	it("still reports a caller with no cookie as signed out", async (): Promise<void> => {
		const response = await fetch(ME);

		expect(response.status).toBe(HTTP_UNAUTHORIZED);
	});
});
