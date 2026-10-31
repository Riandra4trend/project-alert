import { PROFILE_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import {
	presetOfThreshold,
	THRESHOLD_CUSTOM,
	thresholdLabel,
} from "#/libs/profile/match-threshold.ts";
import {
	type TChoiceOption,
	THRESHOLD_PRESET_OPTIONS,
} from "#/routes/_authenticated/profile/_constants/profile-choices.ts";

export const thresholdOptions = (stored: number): readonly TChoiceOption[] =>
	presetOfThreshold(stored) === null
		? A.append(THRESHOLD_PRESET_OPTIONS, {
				value: THRESHOLD_CUSTOM,
				label: thresholdLabel(
					PROFILE_UI_MESSAGE.THRESHOLD.custom.LABEL,
					stored,
				),
				description: PROFILE_UI_MESSAGE.THRESHOLD.custom.DESCRIPTION,
			})
		: THRESHOLD_PRESET_OPTIONS;
