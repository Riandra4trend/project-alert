import { A } from "@mobily/ts-belt";
import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_ERROR_KIND } from "@app/schemas";
import { Effect } from "effect";
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";
import {
	CREDENTIAL_REQUIREMENT,
	SOURCE_CREDENTIAL,
	type TAdapterContext,
	type TAdapterOutput,
	type TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import { EFetch } from "#/source/domain/source-errors.ts";
import {
	ADAPTER_SETTING,
	SOURCE_ADAPTER_KEY,
} from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	authHeaders,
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
import {
	FreelancerPage,
	FreelancerProject,
} from "#/source/infrastructure/adapters/freelancer-schema.ts";
import { freelancerDraftInput } from "#/source/infrastructure/adapters/freelancer-mapping.ts";

export const FREELANCER_URL =
	"https://www.freelancer.com/api/projects/0.1/projects/active/";
const FREELANCER_HOST = "www.freelancer.com";
const PAGE_SIZE_DEFAULT = 50;
const PAGE_SIZE_MAX = 100;
const FLAG_TRUE = "true";
const SORT_FIELD = "time_updated";
const PARAM = {
	LIMIT: "limit",
	OFFSET: "offset",
	JOB_DETAILS: "job_details",
	FULL_DESCRIPTION: "full_description",
	SORT_FIELD: "sort_field",
} as const;

const loadPage = (
	context: TAdapterContext,
	credential: string,
	offset: number,
): Effect.Effect<TPageResult<number>, EAdapterFailure> => {
	const limit = settingNumber(
		context.config.settings,
		ADAPTER_SETTING.PAGE_SIZE,
		PAGE_SIZE_DEFAULT,
		PAGE_SIZE_MAX,
	);
	const url = withQuery(FREELANCER_URL, {
		[PARAM.LIMIT]: limit,
		[PARAM.OFFSET]: offset,
		[PARAM.JOB_DETAILS]: FLAG_TRUE,
		[PARAM.FULL_DESCRIPTION]: FLAG_TRUE,
		[PARAM.SORT_FIELD]: SORT_FIELD,
	});
	return Effect.map(
		fetchJson(
			context,
			{ url, headers: authHeaders(HTTP_HEADER.FREELANCER_OAUTH, credential) },
			FreelancerPage,
		),
		(page): TPageResult<number> => {
			const projects = page.result.projects;
			const nextOffset = offset + A.length(projects);
			const total = page.result.total_count ?? nextOffset;
			return {
				mapped: mapItems(
					projects,
					FreelancerProject,
					(project): TDraftInput | null =>
						project.deleted === true || project.nonpublic === true
							? null
							: freelancerDraftInput(project, context.config.sourceId),
					context.now,
				),
				next:
					A.length(projects) >= limit && nextOffset < total ? nextOffset : null,
			};
		},
	);
};

export const freelancerAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.FREELANCER,
	allowedHosts: [FREELANCER_HOST],
	credential: {
		key: SOURCE_CREDENTIAL.FREELANCER_ACCESS_TOKEN,
		requirement: CREDENTIAL_REQUIREMENT.REQUIRED,
	},
	collect: (context): Effect.Effect<TAdapterOutput, EAdapterFailure> => {
		const credential = context.config.credential;
		return credential === null
			? Effect.fail(
					new EFetch({
						kind: RUN_ERROR_KIND.CONFIG,
						url: FREELANCER_URL,
						status: null,
						message: SOURCE_MESSAGE.CREDENTIAL_MISSING,
					}),
				)
			: collectPages(
					context,
					0,
					(offset): Effect.Effect<TPageResult<number>, EAdapterFailure> =>
						loadPage(context, credential, offset),
				);
	},
};
