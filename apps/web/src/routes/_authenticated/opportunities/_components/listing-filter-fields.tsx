import {
	CATEGORY_LABEL,
	EMPLOYMENT_TYPE_LABEL,
	OPPORTUNITY_TYPE_LABEL,
	OPPORTUNITY_UI_MESSAGE,
	PRICING_MODEL_LABEL,
	REGION_LABEL,
	REMOTE_TYPE_LABEL,
	SENIORITY_LABEL,
} from "@app/messages";
import { COUNTRY_NAME, SENIORITY, type TOpportunityFacets } from "@app/schemas";
import type { FC, ReactElement } from "react";
import type { TListingDraft } from "#/libs/opportunity/listing-draft.ts";
import {
	LISTING_FILTER,
	type TListingKind,
} from "#/libs/opportunity/listing-search.ts";
import {
	facetOptions,
	labelOptions,
	WITHIN_OPTIONS,
} from "#/libs/opportunity/filter-options.ts";
import { visibleFilters } from "#/libs/opportunity/visible-filters.ts";
import { FilterSelect } from "#/routes/_authenticated/_components/filter-select.tsx";
import { CompensationFilter } from "#/routes/_authenticated/opportunities/_components/compensation-filter.tsx";
import { SkillsFilter } from "#/routes/_authenticated/opportunities/_components/skills-filter.tsx";
import { OrganizationFilter } from "#/routes/_authenticated/opportunities/_components/organization-filter.tsx";
import { LISTING_FIELD_ID } from "#/routes/_authenticated/opportunities/_constants/listing.ts";

type TListingFilterFieldsProps = {
	kind: TListingKind;
	facets: TOpportunityFacets;
	draft: TListingDraft;
	onChange: (patch: Partial<TListingDraft>) => void;
};

export const ListingFilterFields: FC<TListingFilterFieldsProps> = (
	props,
): ReactElement => {
	const visible = visibleFilters(props.kind, props.facets);

	return (
		<>
			{visible.has(LISTING_FILTER.TYPE) && (
				<FilterSelect
					id={LISTING_FIELD_ID.TYPE}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_TYPE}
					value={props.draft.type}
					options={labelOptions(OPPORTUNITY_TYPE_LABEL, [])}
					onChange={(type) => props.onChange({ type })}
				/>
			)}
			{visible.has(LISTING_FILTER.EMPLOYMENT_TYPE) && (
				<FilterSelect
					id={LISTING_FIELD_ID.EMPLOYMENT_TYPE}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_EMPLOYMENT}
					value={props.draft.employmentType}
					options={facetOptions(
						props.facets.employmentTypes,
						EMPLOYMENT_TYPE_LABEL,
					)}
					onChange={(employmentType) => props.onChange({ employmentType })}
				/>
			)}
			{visible.has(LISTING_FILTER.PRICING_MODEL) && (
				<FilterSelect
					id={LISTING_FIELD_ID.PRICING_MODEL}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_PRICING}
					value={props.draft.pricingModel}
					options={facetOptions(
						props.facets.pricingModels,
						PRICING_MODEL_LABEL,
					)}
					onChange={(pricingModel) => props.onChange({ pricingModel })}
				/>
			)}
			{visible.has(LISTING_FILTER.MIN_COMPENSATION) && (
				<CompensationFilter
					kind={props.kind}
					facets={props.facets}
					draft={props.draft}
					onChange={props.onChange}
				/>
			)}
			{visible.has(LISTING_FILTER.SENIORITY) && (
				<FilterSelect
					id={LISTING_FIELD_ID.SENIORITY}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_SENIORITY}
					value={props.draft.seniority}
					options={labelOptions(SENIORITY_LABEL, [SENIORITY.UNKNOWN])}
					onChange={(seniority) => props.onChange({ seniority })}
				/>
			)}
			{visible.has(LISTING_FILTER.ORGANIZATION) && (
				<OrganizationFilter
					value={props.draft.organization ?? ""}
					onChange={(organization) => props.onChange({ organization })}
				/>
			)}
			{visible.has(LISTING_FILTER.CATEGORY) && (
				<FilterSelect
					id={LISTING_FIELD_ID.CATEGORY}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_CATEGORY}
					value={props.draft.category}
					options={facetOptions(props.facets.categories, CATEGORY_LABEL)}
					onChange={(category) => props.onChange({ category })}
				/>
			)}
			{visible.has(LISTING_FILTER.REMOTE) && (
				<FilterSelect
					id={LISTING_FIELD_ID.REMOTE}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_REMOTE}
					value={props.draft.remote}
					options={facetOptions(props.facets.remoteTypes, REMOTE_TYPE_LABEL)}
					onChange={(remote) => props.onChange({ remote })}
				/>
			)}
			{visible.has(LISTING_FILTER.COUNTRY) && (
				<FilterSelect
					id={LISTING_FIELD_ID.COUNTRY}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_COUNTRY}
					value={props.draft.country}
					options={facetOptions(props.facets.countries, COUNTRY_NAME)}
					onChange={(country) => props.onChange({ country })}
				/>
			)}
			{visible.has(LISTING_FILTER.REGION) && (
				<FilterSelect
					id={LISTING_FIELD_ID.REGION}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_REGION}
					value={props.draft.region}
					options={labelOptions(REGION_LABEL, [])}
					onChange={(region) => props.onChange({ region })}
				/>
			)}
			{visible.has(LISTING_FILTER.SKILLS) && (
				<SkillsFilter
					facets={props.facets.skills}
					selected={props.draft.skills}
					onChange={(skills) => props.onChange({ skills })}
				/>
			)}
			{visible.has(LISTING_FILTER.DEADLINE_WITHIN) && (
				<FilterSelect
					id={LISTING_FIELD_ID.DEADLINE_WITHIN}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_DEADLINE_WITHIN}
					value={props.draft.deadlineWithinDays}
					options={WITHIN_OPTIONS}
					onChange={(deadlineWithinDays) =>
						props.onChange({ deadlineWithinDays })
					}
				/>
			)}
			{visible.has(LISTING_FILTER.POSTED_WITHIN) && (
				<FilterSelect
					id={LISTING_FIELD_ID.POSTED_WITHIN}
					label={OPPORTUNITY_UI_MESSAGE.FILTER_POSTED_WITHIN}
					value={props.draft.postedWithinDays}
					options={WITHIN_OPTIONS}
					onChange={(postedWithinDays) => props.onChange({ postedWithinDays })}
				/>
			)}
		</>
	);
};
