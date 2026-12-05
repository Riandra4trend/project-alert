import { z } from "zod";

export const SIGNAL = {
	WEBSITE_STATUS: "website.status",
	WEBSITE_HTTPS: "website.https",
	WEBSITE_MOBILE_FRIENDLY: "website.mobile_friendly",
	WEBSITE_PLATFORM: "website.platform",
	WEBSITE_COPYRIGHT_YEAR: "website.copyright_year",
	WEBSITE_ONLINE_BOOKING: "website.online_booking",
	WEBSITE_ONLINE_ORDERING: "website.online_ordering",
	WEBSITE_CONTACT_FORM: "website.contact_form",
	WEBSITE_LIVE_CHAT: "website.live_chat",
	WEBSITE_PAGE_WEIGHT_KB: "website.page_weight_kb",
	WEBSITE_AI_MENTIONS: "website.ai_mentions",
	WEBSITE_CAREERS_PAGE: "website.careers_page",
	CONTACT_PHONE: "contact.phone",
	CONTACT_EMAIL: "contact.email",
	PLACE_OPENING_HOURS: "place.opening_hours",
	HIRING_OPEN_ROLES: "hiring.open_roles",
	HIRING_REPETITIVE_ROLES: "hiring.repetitive_roles",
	HIRING_AI_ROLES: "hiring.ai_roles",
	HIRING_CATEGORIES: "hiring.categories",
	DOCUMENT_TYPE: "document.type",
	POSTING_AGE_DAYS: "posting.age_days",
	POSTING_COMPENSATION_KNOWN: "posting.compensation_known",
	POSTING_REMOTE: "posting.remote",
	POSTING_DEADLINE_DAYS: "posting.deadline_days",
} as const;
export type TSignal = (typeof SIGNAL)[keyof typeof SIGNAL];
export const signalSchema = z.enum(SIGNAL);

export const SIGNAL_VALUE_TYPE = {
	BOOLEAN: "boolean",
	NUMBER: "number",
	TEXT: "text",
	LIST: "list",
} as const;
export type TSignalValueType =
	(typeof SIGNAL_VALUE_TYPE)[keyof typeof SIGNAL_VALUE_TYPE];
export const signalValueTypeSchema = z.enum(SIGNAL_VALUE_TYPE);

export const SIGNAL_SPEC: Readonly<Record<TSignal, TSignalValueType>> = {
	[SIGNAL.WEBSITE_STATUS]: SIGNAL_VALUE_TYPE.TEXT,
	[SIGNAL.WEBSITE_HTTPS]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_MOBILE_FRIENDLY]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_PLATFORM]: SIGNAL_VALUE_TYPE.TEXT,
	[SIGNAL.WEBSITE_COPYRIGHT_YEAR]: SIGNAL_VALUE_TYPE.NUMBER,
	[SIGNAL.WEBSITE_ONLINE_BOOKING]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_ONLINE_ORDERING]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_CONTACT_FORM]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_LIVE_CHAT]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_PAGE_WEIGHT_KB]: SIGNAL_VALUE_TYPE.NUMBER,
	[SIGNAL.WEBSITE_AI_MENTIONS]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.WEBSITE_CAREERS_PAGE]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.CONTACT_PHONE]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.CONTACT_EMAIL]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.PLACE_OPENING_HOURS]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.HIRING_OPEN_ROLES]: SIGNAL_VALUE_TYPE.NUMBER,
	[SIGNAL.HIRING_REPETITIVE_ROLES]: SIGNAL_VALUE_TYPE.NUMBER,
	[SIGNAL.HIRING_AI_ROLES]: SIGNAL_VALUE_TYPE.NUMBER,
	[SIGNAL.HIRING_CATEGORIES]: SIGNAL_VALUE_TYPE.LIST,
	[SIGNAL.DOCUMENT_TYPE]: SIGNAL_VALUE_TYPE.TEXT,
	[SIGNAL.POSTING_AGE_DAYS]: SIGNAL_VALUE_TYPE.NUMBER,
	[SIGNAL.POSTING_COMPENSATION_KNOWN]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.POSTING_REMOTE]: SIGNAL_VALUE_TYPE.BOOLEAN,
	[SIGNAL.POSTING_DEADLINE_DAYS]: SIGNAL_VALUE_TYPE.NUMBER,
};

export const WEBSITE_STATUS = {
	NONE: "none",
	SOCIAL_ONLY: "social_only",
	UNREACHABLE: "unreachable",
	OUTDATED: "outdated",
	BASIC: "basic",
	MODERN: "modern",
} as const;
export type TWebsiteStatus =
	(typeof WEBSITE_STATUS)[keyof typeof WEBSITE_STATUS];
export const websiteStatusSchema = z.enum(WEBSITE_STATUS);

export const WEBSITE_PLATFORM = {
	WORDPRESS: "wordpress",
	WIX: "wix",
	SQUARESPACE: "squarespace",
	SHOPIFY: "shopify",
	WEBFLOW: "webflow",
	OTHER: "other",
} as const;
export type TWebsitePlatform =
	(typeof WEBSITE_PLATFORM)[keyof typeof WEBSITE_PLATFORM];
export const websitePlatformSchema = z.enum(WEBSITE_PLATFORM);

export const DOCUMENT_TYPE = {
	TENDER: "tender",
	GRANT: "grant",
	NEWS: "news",
	DIRECTORY: "directory",
	ARTICLE: "article",
	OTHER: "other",
} as const;
export type TDocumentType = (typeof DOCUMENT_TYPE)[keyof typeof DOCUMENT_TYPE];
export const documentTypeSchema = z.enum(DOCUMENT_TYPE);

export const SIGNAL_LIMIT = {
	TEXT_MAX: 200,
	LIST_ITEM_MAX: 100,
	LIST_MAX: 20,
} as const;

export type TSignalValue = boolean | number | string | readonly string[];

export const signalValueSchema: z.ZodType<TSignalValue> = z.union([
	z.boolean(),
	z.number(),
	z.string().max(SIGNAL_LIMIT.TEXT_MAX),
	z
		.array(z.string().max(SIGNAL_LIMIT.LIST_ITEM_MAX))
		.max(SIGNAL_LIMIT.LIST_MAX),
]);

export type TSignalValues = Partial<Record<TSignal, TSignalValue>>;

export const signalValuesSchema: z.ZodType<TSignalValues> = z.partialRecord(
	signalSchema,
	signalValueSchema,
);
