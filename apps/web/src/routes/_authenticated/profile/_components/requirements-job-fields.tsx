import { PROFILE_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement } from "react";
import { toggleKnown } from "#/libs/profile/capped-list.ts";
import { pickKey } from "#/libs/profile/profile-form-values.ts";
import { AmountField } from "#/routes/_authenticated/profile/_components/amount-field.tsx";
import { CheckboxGroup } from "#/routes/_authenticated/profile/_components/checkbox-group.tsx";
import { NullableSelect } from "#/routes/_authenticated/profile/_components/nullable-select.tsx";
import { PROFILE_FIELD_ID } from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import {
	CURRENCY_KEYS,
	CURRENCY_OPTIONS,
	EMPLOYMENT_TYPE_KEYS,
	EMPLOYMENT_TYPE_OPTIONS,
} from "#/routes/_authenticated/profile/_constants/profile-options.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

const FIELD = PROFILE_UI_MESSAGE.FIELD;
const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const RequirementsJobFields: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<div className="flex flex-col gap-6 rounded-lg border p-4">
		<h3 className="text-sm font-semibold">{SECTION.REQUIREMENTS_JOBS_TITLE}</h3>
		<props.form.Field name="requirements.employmentTypes">
			{(field) => (
				<CheckboxGroup
					id={PROFILE_FIELD_ID.EMPLOYMENT_TYPES}
					legend={FIELD.EMPLOYMENT_TYPES}
					description={FIELD.EMPLOYMENT_TYPES_HINT}
					options={EMPLOYMENT_TYPE_OPTIONS}
					values={field.state.value}
					onToggle={(value) =>
						field.handleChange([
							...toggleKnown(field.state.value, EMPLOYMENT_TYPE_KEYS, value),
						])
					}
				/>
			)}
		</props.form.Field>
		<div className="grid gap-6 sm:grid-cols-2">
			<props.form.Field name="requirements.minAnnualSalary">
				{(field) => (
					<AmountField
						id={PROFILE_FIELD_ID.MIN_SALARY}
						label={FIELD.MIN_SALARY}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={field.handleChange}
					/>
				)}
			</props.form.Field>
			<props.form.Field name="requirements.salaryCurrency">
				{(field) => (
					<NullableSelect
						id={PROFILE_FIELD_ID.SALARY_CURRENCY}
						label={FIELD.SALARY_CURRENCY}
						noneLabel={FIELD.NOT_SET}
						value={field.state.value}
						options={CURRENCY_OPTIONS}
						onChange={(value) =>
							field.handleChange(pickKey(CURRENCY_KEYS, value))
						}
					/>
				)}
			</props.form.Field>
		</div>
	</div>
);
