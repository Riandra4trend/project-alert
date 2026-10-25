import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import { COMPENSATION_PERIOD, REMOTE_TYPE } from "@app/schemas";
import { Effect, Schema } from "effect";
import { resolveCompensation } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { classifyOpportunityType } from "#/source/domain/normalization/employment.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";
import type {
	TAdapterContext,
	TAdapterOutput,
	TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import { SOURCE_ADAPTER_KEY } from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	type EAdapterFailure,
	fetchJson,
	JSON_HEADERS,
	mapItems,
} from "#/source/infrastructure/adapters/adapter-support.ts";

const REMOTEOK_URL = "https://remoteok.com/api";
const REMOTEOK_HOST = "remoteok.com";
const RANGE_SEPARATOR = " - ";
const LEGAL_NOTICE_COUNT = 1;

const RemoteOkJob = Schema.Struct({
	id: Schema.Union([Schema.String, Schema.Number]),
	slug: nullable(Schema.String),
	date: nullable(Schema.String),
	epoch: nullable(Schema.Number),
	company: nullable(Schema.String),
	position: Schema.String,
	tags: nullable(Schema.Array(Schema.String)),
	description: nullable(Schema.String),
	location: nullable(Schema.String),
	salary_min: nullable(Schema.Number),
	salary_max: nullable(Schema.Number),
	apply_url: nullable(Schema.String),
	url: Schema.String,
});

type TRemoteOkJob = typeof RemoteOkJob.Type;

const RemoteOkFeed = Schema.Array(Schema.Unknown);

const salaryAmount = (value: number | null | undefined): number | null =>
	value === null || value === undefined || value <= 0 ? null : value;

const salaryText = (min: number | null, max: number | null): string | null =>
	min === null && max === null
		? null
		: A.join(
				A.uniq(
					presentOnly(
						A.map([min, max], (amount): string | null =>
							amount === null ? null : String(amount),
						),
					),
				),
				RANGE_SEPARATOR,
			);

const toInput = (job: TRemoteOkJob, sourceId: string): TDraftInput => {
	const min = salaryAmount(job.salary_min);
	const max = salaryAmount(job.salary_max);
	const location = job.location?.trim() || null;
	return {
		...DRAFT_INPUT_DEFAULTS,
		type: classifyOpportunityType([job.position]),
		sourceId,
		sourceOpportunityId: String(job.id),
		listingUrl: job.url,
		applyUrl: job.apply_url ?? job.url,
		title: job.position,
		description: job.description ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.HTML,
		organizationName: job.company ?? null,
		publishedAt: job.date ?? job.epoch ?? null,
		locationText: location,
		eligibility: parseEligibility(location),
		remoteType: REMOTE_TYPE.REMOTE,
		tags: job.tags ?? [],
		compensation: resolveCompensation({
			min,
			max,
			currency: null,
			period: COMPENSATION_PERIOD.UNKNOWN,
			text: salaryText(min, max),
		}),
		sourceMetadata: { slug: job.slug ?? null },
	};
};

const collect = (
	context: TAdapterContext,
): Effect.Effect<TAdapterOutput, EAdapterFailure> =>
	Effect.map(
		fetchJson(
			context,
			{ url: REMOTEOK_URL, headers: JSON_HEADERS },
			RemoteOkFeed,
		),
		(feed): TAdapterOutput => {
			const mapped = mapItems(
				A.drop(feed, LEGAL_NOTICE_COUNT),
				RemoteOkJob,
				(job): TDraftInput => toInput(job, context.config.sourceId),
				context.now,
			);
			return {
				drafts: A.take(mapped.drafts, Math.max(0, context.config.maxRecords)),
				invalid: mapped.invalid,
				pages: 1,
				warnings: [],
			};
		},
	);

export const remoteOkAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.REMOTEOK,
	allowedHosts: [REMOTEOK_HOST],
	credential: null,
	collect,
};
