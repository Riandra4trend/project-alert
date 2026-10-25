import { execSync, spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { match } from "ts-pattern";

const WINDOWS_PLATFORM = "win32";

const isWindows = process.platform === WINDOWS_PLATFORM;

export const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

export const apiSpawn = (env: Record<string, string>): ChildProcess =>
	spawn("pnpm", ["--filter", "@app/api", "exec", "node", "src/main.ts"], {
		cwd: REPO_ROOT,
		env,
		stdio: "inherit",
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
