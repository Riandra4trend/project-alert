import { PROFILE_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement } from "react";
import {
	thresholdChoiceOf,
	thresholdOfChoice,
} from "#/libs/profile/match-threshold.ts";
import { ChoiceRadioGroup } from "#/routes/_authenticated/profile/_components/choice-radio-group.tsx";
import { ProfileSection } from "#/routes/_authenticated/profile/_components/profile-section.tsx";
import {
	PROFILE_FIELD_ID,
	PROFILE_SECTION_ID,
} from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import type { TProfileForm } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";
import { thresholdOptions } from "#/routes/_authenticated/profile/_utils/threshold-options.ts";

type TThresholdSectionProps = {
	form: TProfileForm;
	storedThreshold: number;
};

const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const ThresholdSection: FC<TThresholdSectionProps> = (
	props,
): ReactElement => (
	<ProfileSection
		id={PROFILE_SECTION_ID.THRESHOLD}
		title={SECTION.THRESHOLD_TITLE}
		description={SECTION.THRESHOLD_DESCRIPTION}
	>
		<props.form.Field name="matchThreshold">
			{(field) => (
				<ChoiceRadioGroup
					name={PROFILE_FIELD_ID.THRESHOLD}
					legend={SECTION.THRESHOLD_TITLE}
					options={thresholdOptions(props.storedThreshold)}
					value={thresholdChoiceOf(field.state.value)}
					onChange={(choice) =>
						field.handleChange(thresholdOfChoice(choice, props.storedThreshold))
					}
				/>
			)}
		</props.form.Field>
	</ProfileSection>
);
