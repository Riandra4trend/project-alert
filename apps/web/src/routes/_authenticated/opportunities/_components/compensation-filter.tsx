import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { CURRENCY, type TOpportunityFacets } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { facetOptions } from "#/libs/opportunity/filter-options.ts";
import type { TListingDraft } from "#/libs/opportunity/listing-draft.ts";
import {
	LISTING_KIND,
	type TListingKind,
} from "#/libs/opportunity/listing-search.ts";
import { FilterSelect } from "#/routes/_authenticated/_components/filter-select.tsx";
import { LISTING_FIELD_ID } from "#/routes/_authenticated/opportunities/_constants/listing.ts";

type TCompensationFilterProps = {
	kind: TListingKind;
	facets: TOpportunityFacets;
	draft: TListingDraft;
	onChange: (patch: Partial<TListingDraft>) => void;
};

export const CompensationFilter: FC<TCompensationFilterProps> = (
	props,
): ReactElement => (
	<div className="grid grid-cols-[1fr_7rem] gap-2">
		<Field
			id={LISTING_FIELD_ID.MIN_COMPENSATION}
			label={
				props.kind === LISTING_KIND.JOB
					? OPPORTUNITY_UI_MESSAGE.FILTER_SALARY_MIN
					: OPPORTUNITY_UI_MESSAGE.FILTER_BUDGET_MIN
			}
		>
			{(control): ReactElement => (
				<Input
					{...control}
					type="number"
					inputMode="numeric"
					min={0}
					value={props.draft.minCompensation ?? ""}
					onChange={(event) =>
						props.onChange({ minCompensation: event.target.value })
					}
				/>
			)}
		</Field>
		<FilterSelect
			id={LISTING_FIELD_ID.CURRENCY}
			label={OPPORTUNITY_UI_MESSAGE.FILTER_CURRENCY}
			value={props.draft.currency}
			options={facetOptions(props.facets.currencies, CURRENCY)}
			onChange={(currency) => props.onChange({ currency })}
		/>
	</div>
);
