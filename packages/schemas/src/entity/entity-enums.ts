import { z } from "zod";

export const ENTITY_KIND = {
	ORGANIZATION: "organization",
	DOCUMENT: "document",
} as const;
export type TEntityKind = (typeof ENTITY_KIND)[keyof typeof ENTITY_KIND];
export const entityKindSchema = z.enum(ENTITY_KIND);

export const SUBJECT_KIND = {
	ORGANIZATION: "organization",
	DOCUMENT: "document",
	POSTING: "posting",
} as const;
export type TSubjectKind = (typeof SUBJECT_KIND)[keyof typeof SUBJECT_KIND];
export const subjectKindSchema = z.enum(SUBJECT_KIND);

export const IDENTIFIER_SCHEME = {
	DOMAIN: "domain",
	URL: "url",
	OSM: "osm",
	MAPS_PLACE: "maps_place",
	ATS_BOARD: "ats_board",
	REGISTRY: "registry",
	ORG_NAME: "org_name",
	NAME_LOCALITY: "name_locality",
} as const;
export type TIdentifierScheme =
	(typeof IDENTIFIER_SCHEME)[keyof typeof IDENTIFIER_SCHEME];
export const identifierSchemeSchema = z.enum(IDENTIFIER_SCHEME);

export const ATS_PROVIDER = {
	GREENHOUSE: "greenhouse",
	LEVER: "lever",
	ASHBY: "ashby",
} as const;
export type TAtsProvider = (typeof ATS_PROVIDER)[keyof typeof ATS_PROVIDER];
export const atsProviderSchema = z.enum(ATS_PROVIDER);

export const ENTITY_MODERATION = {
	HIDE: "hide",
	UNHIDE: "unhide",
} as const;
export type TEntityModeration =
	(typeof ENTITY_MODERATION)[keyof typeof ENTITY_MODERATION];
export const entityModerationSchema = z.enum(ENTITY_MODERATION);

export const ENTITY_SORT = {
	UPDATED: "updated",
	NAME: "name",
	FIRST_SEEN: "first_seen",
} as const;
export type TEntitySort = (typeof ENTITY_SORT)[keyof typeof ENTITY_SORT];
export const entitySortSchema = z.enum(ENTITY_SORT);

export const ENTITY_LIMIT = {
	NAME_MAX: 200,
	SUMMARY_MAX: 600,
	TEXT_MAX: 5000,
	CATEGORIES_MAX: 10,
	IDENTIFIERS_MAX: 20,
	POSTINGS_MAX: 20,
} as const;
