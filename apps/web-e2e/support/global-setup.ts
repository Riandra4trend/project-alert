import { execSync } from "node:child_process";
import { ADMIN_DATABASE_URL, WEB_E2E_DATABASE_URL } from "./database.ts";
import { apiSpawn, databaseRecreate, REPO_ROOT } from "./process-control.ts";

const API_PORT = 3108;
const API_URL = `http://127.0.0.1:${API_PORT}`;
const DATABASE_URL = WEB_E2E_DATABASE_URL;

const env: Record<string, string> = {
	...(process.env as Record<string, string>),
	NODE_ENV: "test",
	PORT: String(API_PORT),
	DATABASE_URL,
	REDIS_URL: process.env.REDIS_URL ?? "redis://localhost:6379",
	RABBITMQ_URL: process.env.RABBITMQ_URL ?? "amqp://app:app@localhost:5672",
	RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX ?? "10000",
	BETTER_AUTH_URL: API_URL,
	BETTER_AUTH_SECRET: "web-e2e-test-secret-please-do-not-use-in-prod",
	STORAGE_ENDPOINT: process.env.STORAGE_ENDPOINT ?? "http://localhost:9100",
	STORAGE_BUCKET: process.env.STORAGE_BUCKET ?? "project-alert",
	STORAGE_ACCESS_KEY_ID: process.env.STORAGE_ACCESS_KEY_ID ?? "app",
	STORAGE_SECRET_ACCESS_KEY:
		process.env.STORAGE_SECRET_ACCESS_KEY ?? "appsecret",
	WEB_ORIGIN: "http://127.0.0.1:5273",
};

const waitForHealth = async (timeoutMs = 15_000): Promise<void> => {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		try {
			const response = await fetch(`${API_URL}/healthz`);
			if (response.ok) {
				return;
			}
		} catch {}
		await new Promise((resolve) => setTimeout(resolve, 300));
	}
	throw new Error("API did not become healthy in time for web-e2e");
};

const apiAlreadyListening = async (): Promise<boolean> => {
	try {
		await fetch(`${API_URL}/healthz`);
		return true;
	} catch {
		return false;
	}
};

const globalSetup = async (): Promise<void> => {
	if (await apiAlreadyListening()) {
		throw new Error(
			`Port ${API_PORT} is already serving an API (likely leaked by an interrupted web-e2e run); stop it before running web-e2e`,
		);
	}

	const dbName = new URL(DATABASE_URL).pathname.slice(1);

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

	const apiProcess = apiSpawn(env);

	await waitForHealth();

	process.env.__WEB_E2E_API_PID__ = String(apiProcess.pid);
};

export default globalSetup;
