import { PROFILE_UI_MESSAGE } from "@app/messages";
import { PROFILE_LIMIT } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { countryLabel } from "#/libs/opportunity/summary-labels.ts";
import { toggleKnown } from "#/libs/profile/capped-list.ts";
import { searchCountries } from "#/libs/profile/option-search.ts";
import { pickKey } from "#/libs/profile/profile-form-values.ts";
import { KEYWORD_RULE } from "#/libs/profile/tag.ts";
import { CheckboxGroup } from "#/routes/_authenticated/profile/_components/checkbox-group.tsx";
import { NullableSelect } from "#/routes/_authenticated/profile/_components/nullable-select.tsx";
import { ProfileSection } from "#/routes/_authenticated/profile/_components/profile-section.tsx";
import { SearchMultiSelect } from "#/routes/_authenticated/profile/_components/search-multi-select.tsx";
import { TagInput } from "#/routes/_authenticated/profile/_components/tag-input.tsx";
import {
	PROFILE_FIELD_ID,
	PROFILE_SECTION_ID,
} from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import {
	CATEGORY_KEYS,
	CATEGORY_OPTIONS,
	INDUSTRY_KEYS,
	INDUSTRY_OPTIONS,
	REGION_KEYS,
	REGION_OPTIONS,
	REMOTE_TYPE_KEYS,
	REMOTE_TYPE_OPTIONS,
} from "#/routes/_authenticated/profile/_constants/profile-options.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

const FIELD = PROFILE_UI_MESSAGE.FIELD;
const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const PreferencesSection: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<ProfileSection
		id={PROFILE_SECTION_ID.PREFERENCES}
		title={SECTION.PREFERENCES_TITLE}
		description={SECTION.PREFERENCES_DESCRIPTION}
	>
		<props.form.Field name="preferences.preferredCountries">
			{(field) => (
				<SearchMultiSelect
					id={PROFILE_FIELD_ID.PREFERRED_COUNTRIES}
					label={FIELD.PREFERRED_COUNTRIES}
					description={FIELD.PREFERRED_COUNTRIES_HINT}
					placeholder={FIELD.COUNTRIES_PLACEHOLDER}
					matchesLabel={FIELD.COUNTRY_MATCHES}
					selected={field.state.value}
					max={PROFILE_LIMIT.COUNTRIES_MAX}
					search={searchCountries}
					labelOf={countryLabel}
					onChange={field.handleChange}
				/>
			)}
		</props.form.Field>
		<props.form.Field name="preferences.preferredRegions">
			{(field) => (
				<CheckboxGroup
					id={PROFILE_FIELD_ID.PREFERRED_REGIONS}
					legend={FIELD.PREFERRED_REGIONS}
					options={REGION_OPTIONS}
					values={field.state.value}
					onToggle={(value) =>
						field.handleChange([
							...toggleKnown(field.state.value, REGION_KEYS, value),
						])
					}
				/>
			)}
		</props.form.Field>
		<props.form.Field name="preferences.remotePreference">
			{(field) => (
				<NullableSelect
					id={PROFILE_FIELD_ID.REMOTE_PREFERENCE}
					label={FIELD.REMOTE_PREFERENCE}
					noneLabel={FIELD.NO_PREFERENCE}
					value={field.state.value}
					options={REMOTE_TYPE_OPTIONS}
					onChange={(value) =>
						field.handleChange(pickKey(REMOTE_TYPE_KEYS, value))
					}
				/>
			)}
		</props.form.Field>
		<props.form.Field name="preferences.categories">
			{(field) => (
				<CheckboxGroup
					id={PROFILE_FIELD_ID.CATEGORIES}
					legend={FIELD.CATEGORIES}
					options={CATEGORY_OPTIONS}
					values={field.state.value}
					onToggle={(value) =>
						field.handleChange([
							...toggleKnown(field.state.value, CATEGORY_KEYS, value),
						])
					}
				/>
			)}
		</props.form.Field>
		<props.form.Field name="preferences.industries">
			{(field) => (
				<CheckboxGroup
					id={PROFILE_FIELD_ID.INDUSTRIES}
					legend={FIELD.INDUSTRIES}
					options={INDUSTRY_OPTIONS}
					values={field.state.value}
					onToggle={(value) =>
						field.handleChange([
							...toggleKnown(field.state.value, INDUSTRY_KEYS, value),
						])
					}
				/>
			)}
		</props.form.Field>
		<props.form.Field name="preferences.keywords">
			{(field) => (
				<TagInput
					id={PROFILE_FIELD_ID.KEYWORDS}
					label={FIELD.KEYWORDS}
					description={FIELD.KEYWORDS_HINT}
					values={field.state.value}
					rule={KEYWORD_RULE}
					onChange={field.handleChange}
				/>
			)}
		</props.form.Field>
	</ProfileSection>
);
