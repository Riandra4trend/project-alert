import { PROFILE_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { ALERT_SCOPES } from "#/libs/profile/alert-scope.ts";
import {
	THRESHOLD_PRESET_VALUE,
	THRESHOLD_PRESETS,
	thresholdLabel,
} from "#/libs/profile/match-threshold.ts";

export type TChoiceOption = {
	value: string;
	label: string;
	description: string;
};

export const SCOPE_OPTIONS: readonly TChoiceOption[] = A.map(
	ALERT_SCOPES,
	(scope) => ({
		value: scope,
		label: PROFILE_UI_MESSAGE.SCOPE[scope].LABEL,
		description: PROFILE_UI_MESSAGE.SCOPE[scope].DESCRIPTION,
	}),
);

export const THRESHOLD_PRESET_OPTIONS: readonly TChoiceOption[] = A.map(
	THRESHOLD_PRESETS,
	(preset) => ({
		value: preset,
		label: thresholdLabel(
			PROFILE_UI_MESSAGE.THRESHOLD[preset].LABEL,
			THRESHOLD_PRESET_VALUE[preset],
		),
		description: PROFILE_UI_MESSAGE.THRESHOLD[preset].DESCRIPTION,
	}),
);
