import { Button } from "@app/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { Field } from "@app/components/ui/field";
import { Switch } from "@app/components/ui/switch";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import type { TEntitlements, TNotificationPreference } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { SettingsLimitFields } from "#/routes/_authenticated/alerts/_components/settings-limit-fields.tsx";
import { SettingsScheduleFields } from "#/routes/_authenticated/alerts/_components/settings-schedule-fields.tsx";
import { SETTINGS_FIELD_ID } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import {
	useAlertSettingsForm,
	useAlertSettingsMeta,
} from "#/routes/_authenticated/alerts/_hooks/use-alert-settings-form.ts";

const MESSAGE = ALERTS_UI_MESSAGE.SETTINGS;

type TAlertSettingsFormProps = {
	preference: TNotificationPreference;
	entitlements: TEntitlements;
};

export const AlertSettingsForm: FC<TAlertSettingsFormProps> = (
	props,
): ReactElement => {
	const { form, onSubmit } = useAlertSettingsForm(
		props.preference,
		props.entitlements,
	);
	const meta = useAlertSettingsMeta(props.entitlements);

	return (
		<Card>
			<CardHeader>
				<CardTitle>{MESSAGE.TITLE}</CardTitle>
				<CardDescription>{MESSAGE.DESCRIPTION}</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={onSubmit} className="flex flex-col gap-6">
					<form.Field name="emailEnabled">
						{(field) => (
							<Field
								id={SETTINGS_FIELD_ID.EMAIL}
								label={MESSAGE.EMAIL_ENABLED}
								description={MESSAGE.EMAIL_ENABLED_HINT}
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
					</form.Field>
					<SettingsScheduleFields form={form} meta={meta} />
					<SettingsLimitFields form={form} meta={meta} />
					<form.Subscribe
						selector={(state) => [state.isSubmitting, state.isDirty] as const}
					>
						{([isSubmitting, isDirty]) => (
							<Button
								type="submit"
								className="self-start"
								disabled={isSubmitting || !isDirty}
							>
								{isSubmitting ? MESSAGE.SAVING : MESSAGE.SAVE}
							</Button>
						)}
					</form.Subscribe>
				</form>
			</CardContent>
		</Card>
	);
};
