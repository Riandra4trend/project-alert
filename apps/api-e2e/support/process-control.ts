import {
	execSync,
	spawn,
	type ChildProcess,
	type StdioOptions,
} from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { match } from "ts-pattern";

const WINDOWS_PLATFORM = "win32";

const isWindows = process.platform === WINDOWS_PLATFORM;

const LIVENESS_POLL_MS = 300;

export const API_STARTUP_TIMEOUT_MS = 120_000;

export const API_SPAWN_TEST_TIMEOUT_MS = API_STARTUP_TIMEOUT_MS + 30_000;

export const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

export const apiLivenessWait = async (
	url: string,
	timeoutMs: number = API_STARTUP_TIMEOUT_MS,
): Promise<void> => {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		const alive = await fetch(url)
			.then((response) => response.ok)
			.catch(() => false);
		if (alive) {
			return;
		}
		await sleep(LIVENESS_POLL_MS);
	}
	throw new Error(`API did not become live at ${url} within ${timeoutMs}ms`);
};

export const apiSpawn = (
	env: Record<string, string>,
	stdio: StdioOptions = "inherit",
): ChildProcess =>
	spawn("pnpm", ["--filter", "@app/api", "exec", "node", "src/main.ts"], {
		cwd: REPO_ROOT,
		env,
		stdio,
		detached: !isWindows,
		shell: isWindows,
	});

export const processTreeKill = (pid: number): void => {
	try {
		match(isWindows)
			.with(true, (): void => {
				execSync(`taskkill /pid ${pid} /T /F`, { stdio: "ignore" });
			})
			.otherwise((): void => {
				process.kill(-pid);
			});
	} catch {}
};

const quoteIdentifier = (name: string): string =>
	`"${name.replaceAll('"', '""')}"`;

export const databaseRecreate = async (
	adminUrl: string,
	name: string,
): Promise<void> => {
	const client = new pg.Client({ connectionString: adminUrl });
	await client.connect();
	try {
		await client.query(
			`DROP DATABASE IF EXISTS ${quoteIdentifier(name)} WITH (FORCE)`,
		);
		await client.query(`CREATE DATABASE ${quoteIdentifier(name)}`);
	} finally {
		await client.end();
	}
};
