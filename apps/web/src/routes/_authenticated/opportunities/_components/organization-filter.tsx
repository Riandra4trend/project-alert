import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { SEARCH_MAX_LENGTH } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { LISTING_FIELD_ID } from "#/routes/_authenticated/opportunities/_constants/listing.ts";

type TOrganizationFilterProps = {
	value: string;
	onChange: (value: string) => void;
};

export const OrganizationFilter: FC<TOrganizationFilterProps> = (
	props,
): ReactElement => (
	<Field
		id={LISTING_FIELD_ID.ORGANIZATION}
		label={OPPORTUNITY_UI_MESSAGE.FILTER_COMPANY}
	>
		{(control): ReactElement => (
			<Input
				{...control}
				value={props.value}
				maxLength={SEARCH_MAX_LENGTH}
				placeholder={OPPORTUNITY_UI_MESSAGE.FILTER_COMPANY_PLACEHOLDER}
				onChange={(event) => props.onChange(event.target.value)}
			/>
		)}
	</Field>
);
