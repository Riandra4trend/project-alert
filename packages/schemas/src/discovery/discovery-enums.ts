import { z } from "zod";

export const PLAYBOOK = {
	JOB: "job",
	FREELANCE_PROJECT: "freelance_project",
	CLIENT_LEAD: "client_lead",
	AI_AUTOMATION: "ai_automation",
	PARTNERSHIP: "partnership",
	MARKET_RESEARCH: "market_research",
	CUSTOM: "custom",
} as const;
export type TPlaybook = (typeof PLAYBOOK)[keyof typeof PLAYBOOK];
export const playbookSchema = z.enum(PLAYBOOK);

export const MONITOR_FREQUENCY = {
	OFF: "off",
	DAILY: "daily",
	WEEKLY: "weekly",
} as const;
export type TMonitorFrequency =
	(typeof MONITOR_FREQUENCY)[keyof typeof MONITOR_FREQUENCY];
export const monitorFrequencySchema = z.enum(MONITOR_FREQUENCY);

export const SEARCH_STATUS = {
	ACTIVE: "active",
	PAUSED: "paused",
} as const;
export type TSearchStatus = (typeof SEARCH_STATUS)[keyof typeof SEARCH_STATUS];
export const searchStatusSchema = z.enum(SEARCH_STATUS);

export const SEARCH_STATE = {
	IDLE: "idle",
	COLLECTING: "collecting",
	READY: "ready",
	FAILED: "failed",
} as const;
export type TSearchState = (typeof SEARCH_STATE)[keyof typeof SEARCH_STATE];
export const searchStateSchema = z.enum(SEARCH_STATE);

export const RESULT_STATUS = {
	NEW: "new",
	SHORTLISTED: "shortlisted",
	CONTACTED: "contacted",
	IN_PROGRESS: "in_progress",
	WON: "won",
	LOST: "lost",
	DISMISSED: "dismissed",
} as const;
export type TResultStatus = (typeof RESULT_STATUS)[keyof typeof RESULT_STATUS];
export const resultStatusSchema = z.enum(RESULT_STATUS);

export const RESULT_TIER = {
	HOT: "hot",
	WARM: "warm",
	COLD: "cold",
} as const;
export type TResultTier = (typeof RESULT_TIER)[keyof typeof RESULT_TIER];
export const resultTierSchema = z.enum(RESULT_TIER);

export const SIGNAL_OPERATOR = {
	EQ: "eq",
	NEQ: "neq",
	IN: "in",
	GTE: "gte",
	LTE: "lte",
	EXISTS: "exists",
	MISSING: "missing",
} as const;
export type TSignalOperator =
	(typeof SIGNAL_OPERATOR)[keyof typeof SIGNAL_OPERATOR];
export const signalOperatorSchema = z.enum(SIGNAL_OPERATOR);

export const SIGNAL_MODE = {
	REQUIRE: "require",
	PREFER: "prefer",
	EXCLUDE: "exclude",
} as const;
export type TSignalMode = (typeof SIGNAL_MODE)[keyof typeof SIGNAL_MODE];
export const signalModeSchema = z.enum(SIGNAL_MODE);

export const REASON_KIND = {
	KEYWORD: "keyword",
	CATEGORY: "category",
	LOCATION: "location",
	INDUSTRY: "industry",
	SKILL: "skill",
	SIGNAL: "signal",
	CORROBORATION: "corroboration",
	ENRICHMENT: "enrichment",
	FRESHNESS: "freshness",
	UNVERIFIED: "unverified",
} as const;
export type TReasonKind = (typeof REASON_KIND)[keyof typeof REASON_KIND];
export const reasonKindSchema = z.enum(REASON_KIND);

export const NEXT_ACTION = {
	OFFER_WEBSITE: "offer_website",
	OFFER_REDESIGN: "offer_redesign",
	OFFER_MOBILE_SITE: "offer_mobile_site",
	OFFER_ONLINE_BOOKING: "offer_online_booking",
	OFFER_ONLINE_ORDERING: "offer_online_ordering",
	PITCH_SUPPORT_AUTOMATION: "pitch_support_automation",
	PITCH_CHAT_ASSISTANT: "pitch_chat_assistant",
	PITCH_WORKFLOW_AUTOMATION: "pitch_workflow_automation",
	PROPOSE_PARTNERSHIP: "propose_partnership",
	CALL_BUSINESS: "call_business",
	EMAIL_BUSINESS: "email_business",
	VISIT_WEBSITE: "visit_website",
	REVIEW_POSTINGS: "review_postings",
	APPLY_NOW: "apply_now",
	TAILOR_APPLICATION: "tailor_application",
	SEND_PROPOSAL: "send_proposal",
	READ_DOCUMENT: "read_document",
	ADD_TO_SEGMENT: "add_to_segment",
	VERIFY_DETAILS: "verify_details",
} as const;
export type TNextAction = (typeof NEXT_ACTION)[keyof typeof NEXT_ACTION];
export const nextActionSchema = z.enum(NEXT_ACTION);

export const INTERPRET_ENGINE = {
	RULES: "rules",
	MODEL: "model",
} as const;
export type TInterpretEngine =
	(typeof INTERPRET_ENGINE)[keyof typeof INTERPRET_ENGINE];
export const interpretEngineSchema = z.enum(INTERPRET_ENGINE);

export const UNDERSTOOD_KIND = {
	PLAYBOOK: "playbook",
	SUBJECT: "subject",
	CATEGORY: "category",
	LOCATION: "location",
	KEYWORD: "keyword",
	EXCLUDED: "excluded",
	SIGNAL: "signal",
	SKILL: "skill",
	INDUSTRY: "industry",
} as const;
export type TUnderstoodKind =
	(typeof UNDERSTOOD_KIND)[keyof typeof UNDERSTOOD_KIND];
export const understoodKindSchema = z.enum(UNDERSTOOD_KIND);

export const RESULT_SORT = {
	SCORE: "score",
	NEWEST: "newest",
	UPDATED: "updated",
} as const;
export type TResultSort = (typeof RESULT_SORT)[keyof typeof RESULT_SORT];
export const resultSortSchema = z.enum(RESULT_SORT);

export const DISCOVERY_LIMIT = {
	NAME_MAX: 120,
	INSTRUCTION_MIN: 3,
	INSTRUCTION_MAX: 1000,
	TERMS_MAX: 20,
	TERM_MAX: 60,
	CATEGORIES_MAX: 10,
	INDUSTRIES_MAX: 10,
	SKILLS_MAX: 20,
	SIGNALS_MAX: 12,
	NOTES_MAX: 2000,
	REASONS_MAX: 12,
	ACTIONS_MAX: 3,
	VALUES_MAX: 5,
	SCORE_MAX: 100,
	QUERIES_PER_SEARCH_MAX: 6,
	ALERT_ITEMS_MAX: 20,
} as const;

export const RESULT_TIER_THRESHOLD = { HOT: 70, WARM: 45 } as const;
