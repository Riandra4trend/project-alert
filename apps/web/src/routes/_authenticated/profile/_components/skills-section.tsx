import { PROFILE_UI_MESSAGE } from "@app/messages";
import { PROFILE_LIMIT } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { skillLabel } from "#/libs/opportunity/summary-labels.ts";
import { customSkillIssue } from "#/libs/profile/custom-skill.ts";
import { searchSkills } from "#/libs/profile/option-search.ts";
import { ProfileSection } from "#/routes/_authenticated/profile/_components/profile-section.tsx";
import { SearchMultiSelect } from "#/routes/_authenticated/profile/_components/search-multi-select.tsx";
import {
	PROFILE_FIELD_ID,
	PROFILE_SECTION_ID,
} from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

const FIELD = PROFILE_UI_MESSAGE.FIELD;
const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const SkillsSection: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<ProfileSection
		id={PROFILE_SECTION_ID.SKILLS}
		title={SECTION.SKILLS_TITLE}
		description={SECTION.SKILLS_DESCRIPTION}
	>
		<props.form.Field name="skills">
			{(field) => (
				<SearchMultiSelect
					id={PROFILE_FIELD_ID.SKILLS}
					label={FIELD.SKILLS}
					description={FIELD.SKILLS_HINT}
					placeholder={FIELD.SKILLS_PLACEHOLDER}
					matchesLabel={FIELD.SKILL_MATCHES}
					selected={field.state.value}
					max={PROFILE_LIMIT.SKILLS_MAX}
					search={searchSkills}
					customIssue={customSkillIssue}
					labelOf={skillLabel}
					onChange={field.handleChange}
				/>
			)}
		</props.form.Field>
	</ProfileSection>
);
