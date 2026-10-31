import {
	COMPENSATION_PERIOD,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
	type TCompensationPeriod,
	type TEmploymentType,
	type TOpportunityType,
	type TPricingModel,
	type TRemoteType,
} from "@app/schemas";
import { Pool } from "pg";
import { match } from "ts-pattern";
import { uniqueSuffix } from "./accounts.ts";
import { E2E_DATABASE_URL } from "./services.ts";

export const SEEDED_SOURCE = {
	ARBEITNOW: "arbeitnow",
	REMOTEOK: "remoteok",
	FREELANCER: "freelancer",
} as const;

const MS_PER_HOUR = 3_600_000;
const FIXTURE_ORIGIN = "https://fixtures.test.app/opportunities";

export type TFixtureCompensation = {
	min: number | null;
	max: number | null;
	currency: string;
	period: TCompensationPeriod;
};

export type TOpportunityFixture = {
	title: string;
	firstSeenHoursAgo: number;
	type?: TOpportunityType;
	sourceId?: string;
	publishedHoursAgo?: number | null;
	hidden?: boolean;
	duplicateOfId?: string | null;
	skills?: readonly string[];
	remoteType?: TRemoteType;
	compensation?: TFixtureCompensation | null;
	employmentType?: TEmploymentType;
	pricingModel?: TPricingModel;
};

export type TFixtureStore = {
	pool: Pool;
	ids: string[];
};

const hoursAgo = (hours: number): Date =>
	new Date(Date.now() - hours * MS_PER_HOUR);

export const fixtureStoreOpen = (): TFixtureStore => ({
	pool: new Pool({ connectionString: E2E_DATABASE_URL }),
	ids: [],
});

const detailInsert = async (
	store: TFixtureStore,
	id: string,
	fixture: TOpportunityFixture,
): Promise<void> => {
	await match(fixture.type ?? OPPORTUNITY_TYPE.JOB)
		.with(OPPORTUNITY_TYPE.JOB, () =>
			store.pool.query(
				"INSERT INTO opportunity_job (opportunity_id, employment_type) VALUES ($1, $2)",
				[id, fixture.employmentType ?? EMPLOYMENT_TYPE.UNKNOWN],
			),
		)
		.with(OPPORTUNITY_TYPE.FREELANCE_PROJECT, () =>
			store.pool.query(
				"INSERT INTO opportunity_project (opportunity_id, pricing_model) VALUES ($1, $2)",
				[id, fixture.pricingModel ?? PRICING_MODEL.UNKNOWN],
			),
		)
		.exhaustive();
};

export const opportunityInsert = async (
	store: TFixtureStore,
	fixture: TOpportunityFixture,
): Promise<string> => {
	const externalId = `e2e-${uniqueSuffix()}-${uniqueSuffix()}`;
	const firstSeenAt = hoursAgo(fixture.firstSeenHoursAgo);
	const publishedAt =
		fixture.publishedHoursAgo === undefined ||
		fixture.publishedHoursAgo === null
			? null
			: hoursAgo(fixture.publishedHoursAgo);
	const compensation = fixture.compensation ?? null;
	const result = await store.pool.query<{ id: string }>(
		`INSERT INTO opportunity (
			type, source_id, source_opportunity_id, canonical_url, title, title_normalized,
			description_raw, description_text, organization_name, published_at,
			first_seen_at, last_seen_at, last_verified_at, remote_type, skills,
			compensation_min, compensation_max, compensation_currency, compensation_period,
			content_hash, dedupe_key, duplicate_of_id, hidden_at
		) VALUES (
			$1, $2, $3, $4, $5, lower($5), $6, $6, $7, $8, $9, $9, $9, $10, $11,
			$12, $13, $14, $15, $3, $3, $16, $17
		) RETURNING id`,
		[
			fixture.type ?? OPPORTUNITY_TYPE.JOB,
			fixture.sourceId ?? SEEDED_SOURCE.ARBEITNOW,
			externalId,
			`${FIXTURE_ORIGIN}/${externalId}`,
			fixture.title,
			`${fixture.title} description`,
			"Fixture Organization",
			publishedAt,
			firstSeenAt,
			fixture.remoteType ?? REMOTE_TYPE.UNKNOWN,
			[...(fixture.skills ?? [])],
			compensation?.min ?? null,
			compensation?.max ?? null,
			compensation?.currency ?? null,
			compensation?.period ?? COMPENSATION_PERIOD.UNKNOWN,
			fixture.duplicateOfId ?? null,
			fixture.hidden === true ? new Date() : null,
		],
	);
	const id = result.rows[0]?.id ?? "";
	store.ids.push(id);
	await detailInsert(store, id, fixture);
	return id;
};

export const fixtureStoreClose = async (
	store: TFixtureStore,
): Promise<void> => {
	await store.pool.query("DELETE FROM opportunity WHERE id = ANY($1::uuid[])", [
		store.ids,
	]);
	await store.pool.end();
};
