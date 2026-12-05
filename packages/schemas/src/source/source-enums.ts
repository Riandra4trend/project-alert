import { z } from "zod";

export const SOURCE_CATEGORY = {
	JOB_PORTAL: "job_portal",
	FREELANCE_MARKETPLACE: "freelance_marketplace",
	SPECIALIST_BOARD: "specialist_board",
	COMPANY_CAREERS: "company_careers",
	PLACES_DIRECTORY: "places_directory",
	WEB_SEARCH: "web_search",
	COMPANY_WEBSITE: "company_website",
	COMPANY_REGISTRY: "company_registry",
	OTHER: "other",
} as const;
export type TSourceCategory =
	(typeof SOURCE_CATEGORY)[keyof typeof SOURCE_CATEGORY];
export const sourceCategorySchema = z.enum(SOURCE_CATEGORY);

export const ACCESS_METHOD = {
	API: "api",
	RSS: "rss",
	HTML: "html",
	MANUAL: "manual",
} as const;
export type TAccessMethod = (typeof ACCESS_METHOD)[keyof typeof ACCESS_METHOD];
export const accessMethodSchema = z.enum(ACCESS_METHOD);

export const SOURCE_STATUS = {
	ACTIVE: "active",
	PAUSED: "paused",
	DISABLED: "disabled",
	BLOCKED: "blocked",
} as const;
export type TSourceStatus = (typeof SOURCE_STATUS)[keyof typeof SOURCE_STATUS];
export const sourceStatusSchema = z.enum(SOURCE_STATUS);

export const SOURCE_HEALTH = {
	HEALTHY: "healthy",
	DEGRADED: "degraded",
	FAILING: "failing",
	IDLE: "idle",
} as const;
export type TSourceHealth = (typeof SOURCE_HEALTH)[keyof typeof SOURCE_HEALTH];
export const sourceHealthSchema = z.enum(SOURCE_HEALTH);

export const RUN_STATUS = {
	QUEUED: "queued",
	RUNNING: "running",
	SUCCEEDED: "succeeded",
	PARTIAL: "partial",
	FAILED: "failed",
	BLOCKED: "blocked",
	SKIPPED: "skipped",
} as const;
export type TRunStatus = (typeof RUN_STATUS)[keyof typeof RUN_STATUS];
export const runStatusSchema = z.enum(RUN_STATUS);

export const RUN_TRIGGER = {
	SCHEDULE: "schedule",
	MANUAL: "manual",
	QUERY: "query",
} as const;
export type TRunTrigger = (typeof RUN_TRIGGER)[keyof typeof RUN_TRIGGER];
export const runTriggerSchema = z.enum(RUN_TRIGGER);

export const RUN_ERROR_KIND = {
	NETWORK: "network",
	TIMEOUT: "timeout",
	HTTP: "http",
	BLOCKED: "blocked",
	ROBOTS: "robots",
	PARSE: "parse",
	CONFIG: "config",
	INTERNAL: "internal",
} as const;
export type TRunErrorKind =
	(typeof RUN_ERROR_KIND)[keyof typeof RUN_ERROR_KIND];
export const runErrorKindSchema = z.enum(RUN_ERROR_KIND);

export const COLLECTION_MODE = {
	SCHEDULE: "schedule",
	QUERY: "query",
	ENRICH: "enrich",
} as const;
export type TCollectionMode =
	(typeof COLLECTION_MODE)[keyof typeof COLLECTION_MODE];
export const collectionModeSchema = z.enum(COLLECTION_MODE);

export const QUERY_PARAM = {
	KEYWORDS: "keywords",
	CATEGORY: "category",
	LOCATION: "location",
} as const;
export type TQueryParam = (typeof QUERY_PARAM)[keyof typeof QUERY_PARAM];
export const queryParamSchema = z.enum(QUERY_PARAM);

export const SOURCE_SETTING_KIND = {
	TEXT: "text",
	NUMBER: "number",
	BOOLEAN: "boolean",
	LIST: "list",
} as const;
export type TSourceSettingKind =
	(typeof SOURCE_SETTING_KIND)[keyof typeof SOURCE_SETTING_KIND];
export const sourceSettingKindSchema = z.enum(SOURCE_SETTING_KIND);
