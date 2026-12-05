import type {
	TAccessMethod,
	TCollectionQueryParams,
	TIdentifierScheme,
	TOpportunityType,
	TSourceCapabilities,
	TSourceCategory,
	TSourceSettingKind,
} from "@app/schemas";
import type { Effect } from "effect";
import type { TCollectTarget, TEntityDraft } from "#/entity/index.ts";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import type { EAdapterParse, EFetch } from "#/source/domain/source-errors.ts";

export const SOURCE_CREDENTIAL = {
	FREELANCER_ACCESS_TOKEN: "FREELANCER_ACCESS_TOKEN",
	HIMALAYAS_API_KEY: "HIMALAYAS_API_KEY",
	PLACES_API_KEY: "PLACES_API_KEY",
	WEB_SEARCH_API_KEY: "WEB_SEARCH_API_KEY",
} as const;

export type TSourceCredential =
	(typeof SOURCE_CREDENTIAL)[keyof typeof SOURCE_CREDENTIAL];

export const CREDENTIAL_REQUIREMENT = {
	REQUIRED: "required",
	OPTIONAL: "optional",
} as const;

export type TCredentialRequirement =
	(typeof CREDENTIAL_REQUIREMENT)[keyof typeof CREDENTIAL_REQUIREMENT];

export type TSourceCredentialSpec = {
	key: TSourceCredential;
	requirement: TCredentialRequirement;
};

export const FETCH_METHOD = {
	GET: "GET",
	POST: "POST",
} as const;

export type TFetchMethod = (typeof FETCH_METHOD)[keyof typeof FETCH_METHOD];

export type TFetchRequest = {
	url: string;
	method?: TFetchMethod;
	body?: string;
	headers?: Readonly<Record<string, string>>;
};

export type TTargetSpec = {
	scheme: TIdentifierScheme;
	valuePrefix: string | null;
};

export type TAdapterSetting = {
	key: string;
	kind: TSourceSettingKind;
};

export type TFetchResponse = {
	status: number;
	url: string;
	headers: Readonly<Record<string, string>>;
	body: string;
};

export type TSourceRuntimeConfig = {
	sourceId: string;
	maxPages: number;
	maxRecords: number;
	concurrency: number;
	settings: Readonly<Record<string, unknown>>;
	credential: string | null;
};

export type TAdapterContext = {
	config: TSourceRuntimeConfig;
	fetch: (request: TFetchRequest) => Effect.Effect<TFetchResponse, EFetch>;
	isKnown: (sourceOpportunityId: string) => boolean;
	now: Date;
	targets: readonly TCollectTarget[];
	query: TCollectionQueryParams | null;
};

export type TAdapterOutput = {
	drafts: readonly TOpportunityDraft[];
	entities: readonly TEntityDraft[];
	invalid: number;
	pages: number;
	warnings: readonly string[];
};

export type TSourceAdapter = {
	key: string;
	allowedHosts: readonly string[];
	credential: TSourceCredentialSpec | null;
	targets: TTargetSpec | null;
	targetHosts: ((targets: readonly TCollectTarget[]) => readonly string[]) | null;
	settings: readonly TAdapterSetting[];
	collect: (
		context: TAdapterContext,
	) => Effect.Effect<TAdapterOutput, EFetch | EAdapterParse>;
};

export type TSourceCatalogEntry = {
	id: string;
	name: string;
	category: TSourceCategory;
	opportunityTypes: readonly TOpportunityType[];
	websiteUrl: string;
	listingUrl: string | null;
	termsUrl: string | null;
	accessMethod: TAccessMethod;
	adapter: string;
	attribution: string | null;
	enabledByDefault: boolean;
	intervalMinutes: number;
	maxPages: number;
	maxRecords: number;
	concurrency: number;
	rateLimitPerMinute: number;
	timeoutMs: number;
	failureThreshold: number;
	settings: Readonly<Record<string, unknown>>;
	capabilities: TSourceCapabilities;
};
