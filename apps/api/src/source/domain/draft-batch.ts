import { A } from "@mobily/ts-belt";
import type { TOpportunityType } from "@app/schemas";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import { isHttpUrl } from "#/source/domain/web-url.ts";

export const DRAFT_LIMIT = {
	TITLE_MAX: 500,
	ID_MAX: 256,
	URL_MAX: 2_048,
	DESCRIPTION_MAX: 200_000,
	ORGANIZATION_MAX: 300,
} as const;

export type TDraftBatchRules = {
	sourceId: string;
	opportunityTypes: readonly TOpportunityType[];
	maxRecords: number;
};

export type TDraftBatch = {
	valid: readonly TOpportunityDraft[];
	invalid: number;
	duplicates: number;
	capped: boolean;
};

const withinLength = (value: string, max: number): boolean =>
	value.trim().length > 0 && value.length <= max;

export const draftIsValid = (
	draft: TOpportunityDraft,
	rules: TDraftBatchRules,
): boolean =>
	draft.sourceId === rules.sourceId &&
	withinLength(draft.title, DRAFT_LIMIT.TITLE_MAX) &&
	withinLength(draft.sourceOpportunityId, DRAFT_LIMIT.ID_MAX) &&
	isHttpUrl(draft.canonicalUrl, DRAFT_LIMIT.URL_MAX) &&
	(draft.applyUrl === null || isHttpUrl(draft.applyUrl, DRAFT_LIMIT.URL_MAX)) &&
	A.includes(rules.opportunityTypes, draft.type) &&
	draft.descriptionRaw.length <= DRAFT_LIMIT.DESCRIPTION_MAX &&
	draft.descriptionText.length <= DRAFT_LIMIT.DESCRIPTION_MAX &&
	(draft.organizationName === null ||
		draft.organizationName.length <= DRAFT_LIMIT.ORGANIZATION_MAX);

export const draftBatchPrepare = (
	drafts: readonly TOpportunityDraft[],
	rules: TDraftBatchRules,
): TDraftBatch => {
	const accepted = A.filter(drafts, (draft): boolean =>
		draftIsValid(draft, rules),
	);
	const seen = new Set<string>();
	const unique = A.filter(accepted, (draft): boolean => {
		const fresh = !seen.has(draft.sourceOpportunityId);
		seen.add(draft.sourceOpportunityId);
		return fresh;
	});

	return {
		valid: A.take(unique, rules.maxRecords),
		invalid: A.length(drafts) - A.length(accepted),
		duplicates: A.length(accepted) - A.length(unique),
		capped: A.length(unique) > rules.maxRecords,
	};
};
