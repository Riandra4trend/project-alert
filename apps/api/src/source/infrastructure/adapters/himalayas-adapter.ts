import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
	type TPricingModel,
} from "@app/schemas";
import { Effect, Schema } from "effect";
import { periodFromLabel } from "#/source/domain/normalization/compensation.ts";
import { resolveCompensation } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { classifyOpportunityType } from "#/source/domain/normalization/employment.ts";
import {
	eligibilityOf,
	parsePlaces,
} from "#/source/domain/normalization/location.ts";
import {
	CREDENTIAL_REQUIREMENT,
	SOURCE_CREDENTIAL,
	type TAdapterContext,
	type TAdapterOutput,
	type TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import {
	ADAPTER_SETTING,
	SOURCE_ADAPTER_KEY,
} from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	authHeaders,
	BEARER_PREFIX,
	type EAdapterFailure,
	fetchJson,
	HTTP_HEADER,
	mapItems,
	settingNumber,
	withQuery,
} from "#/source/infrastructure/adapters/adapter-support.ts";
import {
	collectPages,
	type TPageResult,
} from "#/source/infrastructure/adapters/paged-collect.ts";

const HIMALAYAS_URL = "https://himalayas.app/jobs/api";
const HIMALAYAS_HOST = "himalayas.app";
const PAGE_SIZE_MAX = 20;
const PARAM = { LIMIT: "limit", CURSOR: "cursor" } as const;
const LIST_SEPARATOR = ", ";

const Strings = nullable(Schema.Array(Schema.String));
const Amount = nullable(Schema.Number);

const HimalayasJob = Schema.Struct({
	guid: Schema.String,
	title: Schema.String,
	excerpt: nullable(Schema.String),
	companyName: nullable(Schema.String),
	companySlug: nullable(Schema.String),
	employmentType: nullable(Schema.String),
	minSalary: Amount,
	maxSalary: Amount,
	currency: nullable(Schema.String),
	salaryPeriod: nullable(Schema.String),
	seniority: Strings,
	locationRestrictions: Strings,
	timezoneRestrictions: nullable(Schema.Array(Schema.Number)),
	categories: Strings,
	parentCategories: Strings,
	description: nullable(Schema.String),
	pubDate: Amount,
	expiryDate: Amount,
	applicationLink: nullable(Schema.String),
});

type THimalayasJob = typeof HimalayasJob.Type;

const HimalayasPage = Schema.Struct({
	jobs: Schema.Array(Schema.Unknown),
	nextCursor: nullable(Schema.String),
});

const pricingOf = (job: THimalayasJob, freelance: boolean): TPricingModel =>
	freelance && periodFromLabel(job.salaryPeriod) === COMPENSATION_PERIOD.HOUR
		? PRICING_MODEL.HOURLY
		: PRICING_MODEL.UNKNOWN;

const toInput = (job: THimalayasJob, sourceId: string): TDraftInput => {
	const employment = presentOnly(
		A.map([job.employmentType], (label): string | null => label ?? null),
	);
	const type = classifyOpportunityType(employment);
	const restrictions = job.locationRestrictions ?? [];
	const restrictionText = A.isEmpty(restrictions)
		? null
		: A.join(restrictions, LIST_SEPARATOR);
	return {
		...DRAFT_INPUT_DEFAULTS,
		type,
		sourceId,
		sourceOpportunityId: job.guid,
		listingUrl: job.guid,
		applyUrl: job.applicationLink ?? job.guid,
		title: job.title,
		description: job.description ?? job.excerpt ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.HTML,
		organizationName: job.companyName ?? null,
		publishedAt: job.pubDate ?? null,
		deadline: job.expiryDate ?? null,
		eligibility: eligibilityOf(
			A.isEmpty(restrictions)
				? { countries: [], regions: [], worldwide: true, exclusive: false }
				: parsePlaces(restrictionText ?? ""),
			restrictionText,
		),
		remoteType: REMOTE_TYPE.REMOTE,
		categoryHints: [...(job.parentCategories ?? []), ...(job.categories ?? [])],
		seniorityLabels: job.seniority ?? [],
		employmentLabels: employment,
		compensation: resolveCompensation({
			min: job.minSalary ?? null,
			max: job.maxSalary ?? null,
			currency: job.currency ?? null,
			period: periodFromLabel(job.salaryPeriod),
			text: null,
		}),
		pricingModel: pricingOf(job, type === OPPORTUNITY_TYPE.FREELANCE_PROJECT),
		sourceMetadata: {
			companySlug: job.companySlug ?? null,
			timezoneRestrictions: job.timezoneRestrictions ?? [],
		},
	};
};

const loadPage = (
	context: TAdapterContext,
	cursor: string,
): Effect.Effect<TPageResult<string>, EAdapterFailure> => {
	const limit = settingNumber(
		context.config.settings,
		ADAPTER_SETTING.PAGE_SIZE,
		PAGE_SIZE_MAX,
		PAGE_SIZE_MAX,
	);
	const url = withQuery(HIMALAYAS_URL, {
		[PARAM.LIMIT]: limit,
		[PARAM.CURSOR]: cursor.length > 0 ? cursor : null,
	});
	const credential = context.config.credential;
	return Effect.map(
		fetchJson(
			context,
			{
				url,
				headers: authHeaders(
					HTTP_HEADER.AUTHORIZATION,
					credential === null ? null : BEARER_PREFIX + credential,
				),
			},
			HimalayasPage,
		),
		(page): TPageResult<string> => ({
			mapped: mapItems(
				page.jobs,
				HimalayasJob,
				(job): TDraftInput => toInput(job, context.config.sourceId),
				context.now,
			),
			next: page.nextCursor || null,
		}),
	);
};

export const himalayasAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.HIMALAYAS,
	allowedHosts: [HIMALAYAS_HOST],
	credential: {
		key: SOURCE_CREDENTIAL.HIMALAYAS_API_KEY,
		requirement: CREDENTIAL_REQUIREMENT.OPTIONAL,
	},
	collect: (context): Effect.Effect<TAdapterOutput, EAdapterFailure> =>
		collectPages(
			context,
			"",
			(cursor): Effect.Effect<TPageResult<string>, EAdapterFailure> =>
				loadPage(context, cursor),
		),
};
