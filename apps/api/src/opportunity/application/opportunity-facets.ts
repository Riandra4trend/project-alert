import {
	CATEGORY_LABEL,
	EMPLOYMENT_TYPE_LABEL,
	PRICING_MODEL_LABEL,
	REMOTE_TYPE_LABEL,
} from "@app/messages";
import {
	COUNTRY_NAME,
	SKILL_LABEL,
	type TFacetCount,
	type TOpportunityFacets,
	type TOpportunityFacetsInput,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { listingCutoffOf } from "#/opportunity/domain/opportunity-access.ts";
import {
	OpportunityRepo,
	type TFacetBucket,
	type TOpportunityRepoId,
} from "#/opportunity/domain/opportunity.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

type TLabelDictionary = Readonly<Record<string, string>>;

const NO_LABELS: TLabelDictionary = {};

export const facetLabelOf = (
	bucket: TFacetBucket,
	labels: TLabelDictionary,
): string => {
	const known = Object.hasOwn(labels, bucket.key)
		? labels[bucket.key]
		: undefined;
	return bucket.label ?? known ?? bucket.key;
};

const labelled = (
	buckets: readonly TFacetBucket[],
	labels: TLabelDictionary,
): TFacetCount[] => [
	...A.map(
		buckets,
		(bucket): TFacetCount => ({
			key: bucket.key,
			label: facetLabelOf(bucket, labels),
			count: bucket.count,
		}),
	),
];

export const opportunityFacets = Effect.fn("opportunityFacets")(function* (
	input: TOpportunityFacetsInput,
	viewerId: string | null,
	now: Date = new Date(),
): Effect.fn.Return<
	TOpportunityFacets,
	EDatabase,
	TOpportunityRepoId | TEntitlementServiceId
> {
	const entitlementService = yield* EntitlementService;
	const opportunityRepo = yield* OpportunityRepo;

	const grant = yield* entitlementService.forUser(viewerId);
	const rows = yield* opportunityRepo.facets(input, {
		viewerId,
		cutoff: listingCutoffOf(now, grant.entitlements.listingDelayHours),
		now,
	});

	return {
		sources: labelled(rows.sources, NO_LABELS),
		categories: labelled(rows.categories, CATEGORY_LABEL),
		countries: labelled(rows.countries, COUNTRY_NAME),
		skills: labelled(rows.skills, SKILL_LABEL),
		employmentTypes: labelled(rows.employmentTypes, EMPLOYMENT_TYPE_LABEL),
		pricingModels: labelled(rows.pricingModels, PRICING_MODEL_LABEL),
		currencies: labelled(rows.currencies, NO_LABELS),
		remoteTypes: labelled(rows.remoteTypes, REMOTE_TYPE_LABEL),
		total: rows.total,
	};
});
