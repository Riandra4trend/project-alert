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
	PRICING_MODEL_KEYS,
	PRICING_MODEL_OPTIONS,
} from "#/routes/_authenticated/profile/_constants/profile-options.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

const FIELD = PROFILE_UI_MESSAGE.FIELD;
const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const RequirementsProjectFields: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<div className="flex flex-col gap-6 rounded-lg border p-4">
		<h3 className="text-sm font-semibold">
			{SECTION.REQUIREMENTS_PROJECTS_TITLE}
		</h3>
		<props.form.Field name="requirements.pricingModels">
			{(field) => (
				<CheckboxGroup
					id={PROFILE_FIELD_ID.PRICING_MODELS}
					legend={FIELD.PRICING_MODELS}
					description={FIELD.PRICING_MODELS_HINT}
					options={PRICING_MODEL_OPTIONS}
					values={field.state.value}
					onToggle={(value) =>
						field.handleChange([
							...toggleKnown(field.state.value, PRICING_MODEL_KEYS, value),
						])
					}
				/>
			)}
		</props.form.Field>
		<div className="grid gap-6 sm:grid-cols-3">
			<props.form.Field name="requirements.minProjectBudget">
				{(field) => (
					<AmountField
						id={PROFILE_FIELD_ID.MIN_BUDGET}
						label={FIELD.MIN_BUDGET}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={field.handleChange}
					/>
				)}
			</props.form.Field>
			<props.form.Field name="requirements.minHourlyRate">
				{(field) => (
					<AmountField
						id={PROFILE_FIELD_ID.MIN_RATE}
						label={FIELD.MIN_RATE}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={field.handleChange}
					/>
				)}
			</props.form.Field>
			<props.form.Field name="requirements.budgetCurrency">
				{(field) => (
					<NullableSelect
						id={PROFILE_FIELD_ID.BUDGET_CURRENCY}
						label={FIELD.BUDGET_CURRENCY}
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
