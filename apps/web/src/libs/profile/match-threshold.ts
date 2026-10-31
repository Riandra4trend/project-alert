import { PROFILE_LIMIT } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";

export const THRESHOLD_PRESET = {
	BROAD: "broad",
	BALANCED: "balanced",
	STRICT: "strict",
} as const;
export type TThresholdPreset =
	(typeof THRESHOLD_PRESET)[keyof typeof THRESHOLD_PRESET];

export const THRESHOLD_CUSTOM = "custom";
export type TThresholdChoice = TThresholdPreset | typeof THRESHOLD_CUSTOM;

export const THRESHOLD_PRESET_VALUE: Readonly<
	Record<TThresholdPreset, number>
> = {
	[THRESHOLD_PRESET.BROAD]: 40,
	[THRESHOLD_PRESET.BALANCED]: PROFILE_LIMIT.THRESHOLD_DEFAULT,
	[THRESHOLD_PRESET.STRICT]: 70,
};

export const THRESHOLD_PRESETS: readonly TThresholdPreset[] = [
	THRESHOLD_PRESET.BROAD,
	THRESHOLD_PRESET.BALANCED,
	THRESHOLD_PRESET.STRICT,
];

export const presetOfThreshold = (value: number): TThresholdPreset | null =>
	A.find(
		THRESHOLD_PRESETS,
		(preset) => THRESHOLD_PRESET_VALUE[preset] === value,
	) ?? null;

export const thresholdChoiceOf = (value: number): TThresholdChoice =>
	presetOfThreshold(value) ?? THRESHOLD_CUSTOM;

export const thresholdOfChoice = (choice: string, stored: number): number =>
	match(choice)
		.with(
			THRESHOLD_PRESET.BROAD,
			THRESHOLD_PRESET.BALANCED,
			THRESHOLD_PRESET.STRICT,
			(preset) => THRESHOLD_PRESET_VALUE[preset],
		)
		.otherwise(() => stored);

export const thresholdLabel = (label: string, value: number): string =>
	`${label} (${String(value)})`;
