import { Field } from "@app/components/ui/field";
import { Switch } from "@app/components/ui/switch";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { PROFILE_LIMIT } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { countryLabel } from "#/libs/opportunity/summary-labels.ts";
import {
	scopeIncludesJobs,
	scopeIncludesProjects,
} from "#/libs/profile/alert-scope.ts";
import { searchCountries } from "#/libs/profile/option-search.ts";
import { KEYWORD_RULE } from "#/libs/profile/tag.ts";
import { ProfileSection } from "#/routes/_authenticated/profile/_components/profile-section.tsx";
import { RequirementsJobFields } from "#/routes/_authenticated/profile/_components/requirements-job-fields.tsx";
import { RequirementsProjectFields } from "#/routes/_authenticated/profile/_components/requirements-project-fields.tsx";
import { SearchMultiSelect } from "#/routes/_authenticated/profile/_components/search-multi-select.tsx";
import { TagInput } from "#/routes/_authenticated/profile/_components/tag-input.tsx";
import {
	PROFILE_FIELD_ID,
	PROFILE_SECTION_ID,
} from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

const FIELD = PROFILE_UI_MESSAGE.FIELD;
const SECTION = PROFILE_UI_MESSAGE.SECTION;

type THiddenNoticeProps = {
	text: string;
};

const HiddenNotice: FC<THiddenNoticeProps> = (props): ReactElement => (
	<p className="rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
		{props.text}
	</p>
);

export const RequirementsSection: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<ProfileSection
		id={PROFILE_SECTION_ID.REQUIREMENTS}
		title={SECTION.REQUIREMENTS_TITLE}
		description={SECTION.REQUIREMENTS_DESCRIPTION}
	>
		<props.form.Field name="requirements.eligibleCountries">
			{(field) => (
				<SearchMultiSelect
					id={PROFILE_FIELD_ID.COUNTRIES}
					label={FIELD.COUNTRIES}
					description={FIELD.COUNTRIES_HINT}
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
		<props.form.Field name="requirements.remoteOnly">
			{(field) => (
				<Field
					id={PROFILE_FIELD_ID.REMOTE_ONLY}
					label={FIELD.REMOTE_ONLY}
					description={FIELD.REMOTE_ONLY_HINT}
				>
					{(control): ReactElement => (
						<Switch
							{...control}
							checked={field.state.value}
							onCheckedChange={field.handleChange}
						/>
					)}
				</Field>
			)}
		</props.form.Field>
		<props.form.Field name="requirements.excludedKeywords">
			{(field) => (
				<TagInput
					id={PROFILE_FIELD_ID.EXCLUDED_KEYWORDS}
					label={FIELD.EXCLUDED_KEYWORDS}
					description={FIELD.EXCLUDED_KEYWORDS_HINT}
					values={field.state.value}
					rule={KEYWORD_RULE}
					onChange={field.handleChange}
				/>
			)}
		</props.form.Field>
		<props.form.Subscribe selector={(state) => state.values.alertScope}>
			{(scope) => (
				<div className="flex flex-col gap-4">
					{scopeIncludesJobs(scope) ? (
						<RequirementsJobFields form={props.form} />
					) : (
						<HiddenNotice text={SECTION.JOBS_HIDDEN} />
					)}
					{scopeIncludesProjects(scope) ? (
						<RequirementsProjectFields form={props.form} />
					) : (
						<HiddenNotice text={SECTION.PROJECTS_HIDDEN} />
					)}
				</div>
			)}
		</props.form.Subscribe>
	</ProfileSection>
);
