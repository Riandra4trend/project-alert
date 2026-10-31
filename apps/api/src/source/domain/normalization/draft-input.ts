import {
	PRICING_MODEL,
	type TOpportunityType,
	type TPricingModel,
	type TRemoteType,
} from "@app/schemas";
import type { TCompensationParse } from "#/source/domain/normalization/compensation.ts";
import type { TEligibilityParse } from "#/source/domain/normalization/location.ts";
import type { TDateValue } from "#/source/domain/normalization/parse-date.ts";

export const DESCRIPTION_FORMAT = {
	HTML: "html",
	TEXT: "text",
} as const;

export type TDescriptionFormat =
	(typeof DESCRIPTION_FORMAT)[keyof typeof DESCRIPTION_FORMAT];

export type TDraftInput = {
	type: TOpportunityType;
	sourceId: string;
	sourceOpportunityId: string;
	listingUrl: string;
	applyUrl: string | null;
	title: string;
	description: string;
	descriptionFormat: TDescriptionFormat;
	organizationName: string | null;
	publishedAt: TDateValue;
	deadline: TDateValue;
	locationText: string | null;
	eligibility: TEligibilityParse;
	remoteType: TRemoteType;
	tags: readonly string[];
	explicitSkills: readonly string[];
	categoryHints: readonly string[];
	seniorityLabels: readonly string[];
	employmentLabels: readonly string[];
	compensation: TCompensationParse;
	pricingModel: TPricingModel;
	bidCount: number | null;
	workload: string | null;
	sourceMetadata: Readonly<Record<string, unknown>>;
};

export type TDraftInputDefaults = Pick<
	TDraftInput,
	| "deadline"
	| "locationText"
	| "tags"
	| "explicitSkills"
	| "categoryHints"
	| "seniorityLabels"
	| "employmentLabels"
	| "pricingModel"
	| "bidCount"
	| "workload"
	| "sourceMetadata"
>;

export const DRAFT_INPUT_DEFAULTS: TDraftInputDefaults = {
	deadline: null,
	locationText: null,
	tags: [],
	explicitSkills: [],
	categoryHints: [],
	seniorityLabels: [],
	employmentLabels: [],
	pricingModel: PRICING_MODEL.UNKNOWN,
	bidCount: null,
	workload: null,
	sourceMetadata: {},
};
