import { ALERT_FREQUENCY_LABEL } from "@app/messages";
import {
	ALERT_FREQUENCY,
	alertFrequencySchema,
	type TAlertFrequency,
	type TEntitlements,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { match } from "ts-pattern";

export type TFrequencyOption = {
	value: TAlertFrequency;
	label: string;
};

const FALLBACK_FREQUENCY: TAlertFrequency = ALERT_FREQUENCY.DAILY;

const listedInPlan = (
	entitlements: TEntitlements,
	frequency: TAlertFrequency,
): boolean =>
	A.isEmpty(entitlements.alertFrequencies) ||
	A.includes(entitlements.alertFrequencies, frequency);

export const frequencyAllowed = (
	entitlements: TEntitlements,
	frequency: TAlertFrequency,
): boolean =>
	match(frequency)
		.with(ALERT_FREQUENCY.INSTANT, (): boolean => entitlements.instantAlerts)
		.otherwise((): boolean => true) && listedInPlan(entitlements, frequency);

export const instantLocked = (entitlements: TEntitlements): boolean =>
	!frequencyAllowed(entitlements, ALERT_FREQUENCY.INSTANT);

const optionOf = (frequency: TAlertFrequency): TFrequencyOption => ({
	value: frequency,
	label: ALERT_FREQUENCY_LABEL[frequency],
});

export const frequencyOptions = (
	entitlements: TEntitlements,
): readonly TFrequencyOption[] => {
	const allowed = A.filter(D.values(ALERT_FREQUENCY), (frequency) =>
		frequencyAllowed(entitlements, frequency),
	);
	return A.map(A.isEmpty(allowed) ? [FALLBACK_FREQUENCY] : allowed, optionOf);
};

export const frequencyFor = (
	stored: TAlertFrequency,
	entitlements: TEntitlements,
): TAlertFrequency =>
	frequencyAllowed(entitlements, stored)
		? stored
		: (A.head(frequencyOptions(entitlements))?.value ?? FALLBACK_FREQUENCY);

export const frequencyOf = (value: string): TAlertFrequency => {
	const parsed = alertFrequencySchema.safeParse(value);
	return parsed.success ? parsed.data : FALLBACK_FREQUENCY;
};
