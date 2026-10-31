import {
	ACCESS_METHOD,
	COMPENSATION_PERIOD,
	DATA_QUALITY,
	ELIGIBILITY_SCOPE,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	REMOTE_TYPE,
	RUN_STATUS,
	RUN_TRIGGER,
	SENIORITY,
	SOURCE_CATEGORY,
	SOURCE_STATUS,
} from "@app/schemas";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import type { TSourceRow } from "#/source/domain/source.ts";
import type { TSourceRunRow } from "#/source/domain/source-run.ts";
import type {
	TAdapterOutput,
	TSourceAdapter,
} from "#/source/domain/source-adapter.ts";

export const NOW = new Date("2026-10-25T00:00:00Z");
export const SOURCE_ID = "example";
export const RUN_ID = "11111111-1111-4111-8111-111111111111";

export const sourceRow = (overrides: Partial<TSourceRow> = {}): TSourceRow => ({
	id: SOURCE_ID,
	name: "Example",
	category: SOURCE_CATEGORY.JOB_PORTAL,
	opportunityTypes: [OPPORTUNITY_TYPE.JOB],
	websiteUrl: "https://jobs.example.com",
	listingUrl: null,
	termsUrl: null,
	accessMethod: ACCESS_METHOD.API,
	adapter: SOURCE_ID,
	attribution: null,
	enabled: true,
	status: SOURCE_STATUS.ACTIVE,
	intervalMinutes: 60,
	maxPages: 5,
	maxRecords: 500,
	concurrency: 1,
	rateLimitPerMinute: 10,
	timeoutMs: 20_000,
	failureThreshold: 3,
	config: {},
	consecutiveFailures: 0,
	lastRunAt: null,
	lastSuccessAt: null,
	lastError: null,
	nextRunAt: null,
	createdAt: NOW,
	updatedAt: NOW,
	...overrides,
});

export const runRow = (
	overrides: Partial<TSourceRunRow> = {},
): TSourceRunRow => ({
	id: RUN_ID,
	sourceId: SOURCE_ID,
	trigger: RUN_TRIGGER.SCHEDULE,
	triggeredBy: null,
	status: RUN_STATUS.QUEUED,
	startedAt: null,
	finishedAt: null,
	durationMs: null,
	pagesFetched: 0,
	requestsMade: 0,
	itemsSeen: 0,
	itemsCreated: 0,
	itemsUpdated: 0,
	itemsUnchanged: 0,
	itemsInvalid: 0,
	errorKind: null,
	errorMessage: null,
	createdAt: NOW,
	...overrides,
});

export const draft = (
	overrides: Partial<TOpportunityDraft> = {},
): TOpportunityDraft => ({
	type: OPPORTUNITY_TYPE.JOB,
	sourceId: SOURCE_ID,
	sourceOpportunityId: "a",
	canonicalUrl: "https://jobs.example.com/a",
	applyUrl: null,
	title: "Engineer",
	descriptionRaw: "",
	descriptionText: "",
	organizationName: null,
	publishedAt: null,
	locationText: null,
	countries: [],
	eligibilityScope: ELIGIBILITY_SCOPE.UNKNOWN,
	eligibleCountries: [],
	eligibleRegions: [],
	eligibilityText: null,
	remoteType: REMOTE_TYPE.UNKNOWN,
	skills: [],
	tags: [],
	category: null,
	industry: null,
	seniority: SENIORITY.UNKNOWN,
	compensation: {
		min: null,
		max: null,
		currency: null,
		period: COMPENSATION_PERIOD.UNKNOWN,
		text: null,
	},
	applicationDeadline: null,
	status: OPPORTUNITY_STATUS.ACTIVE,
	qualityStatus: DATA_QUALITY.COMPLETE,
	qualityIssues: [],
	sourceMetadata: {},
	job: null,
	project: null,
	...overrides,
});

export const adapterOf = (
	collect: TSourceAdapter["collect"],
	credential: TSourceAdapter["credential"] = null,
): TSourceAdapter => ({
	key: SOURCE_ID,
	allowedHosts: ["jobs.example.com"],
	credential,
	collect,
});

export const adapterOutput = (
	overrides: Partial<TAdapterOutput> = {},
): TAdapterOutput => ({
	drafts: [],
	invalid: 0,
	pages: 1,
	warnings: [],
	...overrides,
});
