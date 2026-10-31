import { randomUUID } from "node:crypto";
import { OPPORTUNITY_TYPE } from "@app/schemas";
import pg from "pg";
import { WEB_E2E_DATABASE_URL } from "./database.ts";

const HOUR_MS = 3_600_000;
const FIXTURE_ORIGIN = "https://e2e.example.test/jobs";

export const FIXTURE_SOURCE = {
	ID: "arbeitnow",
	NAME: "Arbeitnow",
	ATTRIBUTION: "Listing from Arbeitnow (arbeitnow.com)",
} as const;

export type TJobFixtureInput = {
	title: string;
	organizationName: string;
	ageHours: number;
};

export type TJobFixture = TJobFixtureInput & {
	id: string;
	canonicalUrl: string;
};

const withClient = async <T>(
	run: (client: pg.Client) => Promise<T>,
): Promise<T> => {
	const client = new pg.Client({ connectionString: WEB_E2E_DATABASE_URL });
	await client.connect();
	try {
		return await run(client);
	} finally {
		await client.end();
	}
};

const insertJob = async (
	client: pg.Client,
	input: TJobFixtureInput,
): Promise<TJobFixture> => {
	const externalId = randomUUID();
	const canonicalUrl = `${FIXTURE_ORIGIN}/${externalId}`;
	const seenAt = new Date(Date.now() - input.ageHours * HOUR_MS);
	const result = await client.query<{ id: string }>(
		`INSERT INTO opportunity (type, source_id, source_opportunity_id, canonical_url, title, title_normalized, description_raw, description_text, organization_name, organization_normalized, published_at, first_seen_at, last_seen_at, last_verified_at, content_hash, dedupe_key)
		VALUES ($1, $2, $3, $4, $5, lower($5), $6, $6, $7, lower($7), $8, $8, $8, $8, $3, $3)
		RETURNING id`,
		[
			OPPORTUNITY_TYPE.JOB,
			FIXTURE_SOURCE.ID,
			externalId,
			canonicalUrl,
			input.title,
			`${input.title} at ${input.organizationName}.`,
			input.organizationName,
			seenAt,
		],
	);
	const id = result.rows[0]?.id ?? "";
	await client.query(
		"INSERT INTO opportunity_job (opportunity_id) VALUES ($1)",
		[id],
	);
	return { ...input, id, canonicalUrl };
};

export const jobFixturesInsert = (
	inputs: readonly TJobFixtureInput[],
): Promise<TJobFixture[]> =>
	withClient(async (client): Promise<TJobFixture[]> => {
		const fixtures: TJobFixture[] = [];
		for (const input of inputs) {
			fixtures.push(await insertJob(client, input));
		}
		return fixtures;
	});

export const jobFixturesDelete = (
	fixtures: readonly TJobFixture[],
): Promise<void> =>
	withClient(async (client): Promise<void> => {
		await client.query("DELETE FROM opportunity WHERE id = ANY($1::uuid[])", [
			fixtures.map((fixture) => fixture.id),
		]);
	});
