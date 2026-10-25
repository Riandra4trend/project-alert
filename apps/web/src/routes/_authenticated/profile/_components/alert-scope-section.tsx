import { PROFILE_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement } from "react";
import { ALERT_SCOPES } from "#/libs/profile/alert-scope.ts";
import { pickKey } from "#/libs/profile/profile-form-values.ts";
import { ChoiceRadioGroup } from "#/routes/_authenticated/profile/_components/choice-radio-group.tsx";
import { ProfileSection } from "#/routes/_authenticated/profile/_components/profile-section.tsx";
import { SCOPE_OPTIONS } from "#/routes/_authenticated/profile/_constants/profile-choices.ts";
import {
	PROFILE_FIELD_ID,
	PROFILE_SECTION_ID,
} from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const AlertScopeSection: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<ProfileSection
		id={PROFILE_SECTION_ID.ALERTS}
		title={SECTION.ALERTS_TITLE}
		description={SECTION.ALERTS_DESCRIPTION}
	>
		<props.form.Field name="alertScope">
			{(field) => (
				<ChoiceRadioGroup
					name={PROFILE_FIELD_ID.ALERT_SCOPE}
					legend={SECTION.ALERTS_TITLE}
					options={SCOPE_OPTIONS}
					value={field.state.value}
					onChange={(value) =>
						field.handleChange(
							pickKey(ALERT_SCOPES, value) ?? field.state.value,
						)
					}
				/>
			)}
		</props.form.Field>
	</ProfileSection>
);
