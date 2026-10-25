import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { Effect, Schema } from "effect";
import { parseCompensationText } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { classifyOpportunityType } from "#/source/domain/normalization/employment.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";
import {
	detectRemoteType,
	remoteTypeWithFlag,
} from "#/source/domain/normalization/remote-type.ts";
import type {
	TAdapterContext,
	TAdapterOutput,
	TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import { SOURCE_ADAPTER_KEY } from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	fetchJson,
	JSON_HEADERS,
	mapItems,
	type EAdapterFailure,
} from "#/source/infrastructure/adapters/adapter-support.ts";
import {
	collectPages,
	type TPageResult,
} from "#/source/infrastructure/adapters/paged-collect.ts";

const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";
const ARBEITNOW_HOST = "www.arbeitnow.com";

const ArbeitnowJob = Schema.Struct({
	slug: Schema.String,
	company_name: nullable(Schema.String),
	title: Schema.String,
	description: nullable(Schema.String),
	remote: nullable(Schema.Boolean),
	url: Schema.String,
	tags: nullable(Schema.Array(Schema.String)),
	job_types: nullable(Schema.Array(Schema.String)),
	location: nullable(Schema.String),
	created_at: nullable(Schema.Number),
});

type TArbeitnowJob = typeof ArbeitnowJob.Type;

const ArbeitnowPage = Schema.Struct({
	data: Schema.Array(Schema.Unknown),
	links: nullable(Schema.Struct({ next: nullable(Schema.String) })),
});

const toInput = (job: TArbeitnowJob, sourceId: string): TDraftInput => {
	const jobTypes = job.job_types ?? [];
	const location = job.location ?? null;
	return {
		...DRAFT_INPUT_DEFAULTS,
		type: classifyOpportunityType([...jobTypes, job.title]),
		sourceId,
		sourceOpportunityId: job.slug,
		listingUrl: job.url,
		applyUrl: job.url,
		title: job.title,
		description: job.description ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.HTML,
		organizationName: job.company_name ?? null,
		publishedAt: job.created_at ?? null,
		locationText: location,
		eligibility: parseEligibility(null),
		remoteType: remoteTypeWithFlag(
			detectRemoteType([job.title, location, ...jobTypes]),
			job.remote === true,
		),
		tags: job.tags ?? [],
		seniorityLabels: jobTypes,
		employmentLabels: jobTypes,
		compensation: parseCompensationText(null),
		sourceMetadata: { jobTypes },
	};
};

const loadPage = (
	context: TAdapterContext,
	url: string,
): Effect.Effect<TPageResult<string>, EAdapterFailure> =>
	Effect.map(
		fetchJson(context, { url, headers: JSON_HEADERS }, ArbeitnowPage),
		(page): TPageResult<string> => ({
			mapped: mapItems(
				page.data,
				ArbeitnowJob,
				(job): TDraftInput => toInput(job, context.config.sourceId),
				context.now,
			),
			next: page.links?.next ?? null,
		}),
	);

export const arbeitnowAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.ARBEITNOW,
	allowedHosts: [ARBEITNOW_HOST],
	credential: null,
	collect: (context): Effect.Effect<TAdapterOutput, EAdapterFailure> =>
		collectPages(
			context,
			ARBEITNOW_URL,
			(url): Effect.Effect<TPageResult<string>, EAdapterFailure> =>
				loadPage(context, url),
		),
};
