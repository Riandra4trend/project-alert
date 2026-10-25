import { ALERTS_UI_MESSAGE } from "@app/messages";
import {
	notificationPreferenceUpdateInputSchema,
	type TEntitlements,
	type TNotificationPreference,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { useForm } from "@tanstack/react-form";
import type { FormEvent } from "react";
import type { z } from "zod";
import {
	frequencyOptions,
	instantLocked,
	type TFrequencyOption,
} from "#/libs/alerts/frequency-options.ts";
import { localDateOf } from "#/libs/alerts/pause-until.ts";
import { preferenceDefaults } from "#/libs/alerts/preference-defaults.ts";
import { dailyCapHint } from "#/libs/alerts/schedule-options.ts";
import {
	browserTimezone,
	supportedTimezones,
	timezoneOptions,
} from "#/libs/alerts/timezone.ts";
import type { TFormHook, TSchemaForm } from "#/libs/forms/form-hook.ts";
import type { TOption } from "#/libs/opportunity/filter-options.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";

type TSettingsValues = z.input<typeof notificationPreferenceUpdateInputSchema>;

export type TAlertSettingsForm = TFormHook<
	TSchemaForm<TSettingsValues, typeof notificationPreferenceUpdateInputSchema>
>;

export type TAlertSettingsMeta = {
	frequencies: readonly TFrequencyOption[];
	instantLocked: boolean;
	capHint: string;
	today: string;
	timezonesFor: (current: string) => readonly TOption[];
};

const SUPPORTED_TIMEZONES = supportedTimezones(Intl);

export const useAlertSettingsMeta = (
	entitlements: TEntitlements,
): TAlertSettingsMeta => ({
	frequencies: frequencyOptions(entitlements),
	instantLocked: instantLocked(entitlements),
	capHint: dailyCapHint(entitlements.dailyAlertCap),
	today: localDateOf(new Date()),
	timezonesFor: (current: string): readonly TOption[] =>
		A.map(timezoneOptions(current, SUPPORTED_TIMEZONES), (zone) => ({
			value: zone,
			label: zone,
		})),
});

export const useAlertSettingsForm = (
	preference: TNotificationPreference,
	entitlements: TEntitlements,
): TAlertSettingsForm => {
	const mutation = useProcedureMutation(orpc.notification.updatePreferences, {
		message: ALERTS_UI_MESSAGE.SETTINGS.SAVED,
		invalidates: [orpc.notification.key(), orpc.match.key()],
	});

	const form = useForm({
		defaultValues: preferenceDefaults(
			preference,
			entitlements,
			browserTimezone(),
		),
		validators: {
			onBlur: notificationPreferenceUpdateInputSchema,
			onSubmit: notificationPreferenceUpdateInputSchema,
		},
		onSubmit: async ({ value, formApi }): Promise<void> => {
			await mutation.mutateAsync(value).then(
				(saved): void => formApi.reset(saved),
				(): void => undefined,
			);
		},
	});

	const onSubmit = (event: FormEvent): void => {
		event.preventDefault();
		void form.handleSubmit();
	};

	return { form, onSubmit };
};
