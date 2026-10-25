import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { REMOTE_TYPE } from "@app/schemas";
import { Effect, Schema } from "effect";
import { periodFromLabel } from "#/source/domain/normalization/compensation.ts";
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
import {
	ADAPTER_SETTING,
	SOURCE_ADAPTER_KEY,
} from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	type EAdapterFailure,
	fetchJson,
	JSON_HEADERS,
	mapItems,
	settingNumber,
	withQuery,
} from "#/source/infrastructure/adapters/adapter-support.ts";
import {
	collectPages,
	type TPageResult,
} from "#/source/infrastructure/adapters/paged-collect.ts";

const JOBICY_URL = "https://jobicy.com/api/jobs";
const JOBICY_HOST = "jobicy.com";
const COUNT_DEFAULT = 100;
const COUNT_MAX = 200;
const PARAM = { COUNT: "count", CURSOR: "cursor" } as const;

const Strings = nullable(Schema.Array(Schema.String));

const JobicyJob = Schema.Struct({
	id: Schema.Union([Schema.Number, Schema.String]),
	url: Schema.String,
	jobSlug: nullable(Schema.String),
	jobTitle: Schema.String,
	companyName: nullable(Schema.String),
	jobIndustry: Strings,
	jobType: Strings,
	jobGeo: nullable(Schema.String),
	jobLevel: nullable(Schema.String),
	jobExcerpt: nullable(Schema.String),
	jobDescription: nullable(Schema.String),
	pubDate: nullable(Schema.String),
	salaryMin: Schema.optionalKey(Schema.NullOr(Schema.Number)),
	salaryMax: Schema.optionalKey(Schema.NullOr(Schema.Number)),
	salaryCurrency: Schema.optionalKey(Schema.NullOr(Schema.String)),
	salaryPeriod: Schema.optionalKey(Schema.NullOr(Schema.String)),
});

type TJobicyJob = typeof JobicyJob.Type;

const JobicyPage = Schema.Struct({
	jobs: Schema.Array(Schema.Unknown),
	nextCursor: nullable(Schema.String),
	hasMore: nullable(Schema.Boolean),
});

const toInput = (job: TJobicyJob, sourceId: string): TDraftInput => {
	const jobTypes = job.jobType ?? [];
	return {
		...DRAFT_INPUT_DEFAULTS,
		type: classifyOpportunityType([...jobTypes, job.jobTitle]),
		sourceId,
		sourceOpportunityId: String(job.id),
		listingUrl: job.url,
		applyUrl: job.url,
		title: job.jobTitle,
		description: job.jobDescription ?? job.jobExcerpt ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.HTML,
		organizationName: job.companyName ?? null,
		publishedAt: job.pubDate ?? null,
		eligibility: parseEligibility(job.jobGeo ?? null),
		remoteType: REMOTE_TYPE.REMOTE,
		categoryHints: job.jobIndustry ?? [],
		seniorityLabels: job.jobLevel ? [job.jobLevel] : [],
		employmentLabels: jobTypes,
		compensation: resolveCompensation({
			min: job.salaryMin ?? null,
			max: job.salaryMax ?? null,
			currency: job.salaryCurrency ?? null,
			period: periodFromLabel(job.salaryPeriod),
			text: null,
		}),
		sourceMetadata: {
			jobSlug: job.jobSlug ?? null,
			jobLevel: job.jobLevel ?? null,
		},
	};
};

const loadPage = (
	context: TAdapterContext,
	cursor: string,
): Effect.Effect<TPageResult<string>, EAdapterFailure> => {
	const url = withQuery(JOBICY_URL, {
		[PARAM.COUNT]: settingNumber(
			context.config.settings,
			ADAPTER_SETTING.PAGE_SIZE,
			COUNT_DEFAULT,
			COUNT_MAX,
		),
		[PARAM.CURSOR]: cursor.length > 0 ? cursor : null,
	});
	return Effect.map(
		fetchJson(context, { url, headers: JSON_HEADERS }, JobicyPage),
		(page): TPageResult<string> => ({
			mapped: mapItems(
				page.jobs,
				JobicyJob,
				(job): TDraftInput => toInput(job, context.config.sourceId),
				context.now,
			),
			next: page.hasMore === true && page.nextCursor ? page.nextCursor : null,
		}),
	);
};

export const jobicyAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.JOBICY,
	allowedHosts: [JOBICY_HOST],
	credential: null,
	collect: (context): Effect.Effect<TAdapterOutput, EAdapterFailure> =>
		collectPages(
			context,
			"",
			(cursor): Effect.Effect<TPageResult<string>, EAdapterFailure> =>
				loadPage(context, cursor),
		),
};
