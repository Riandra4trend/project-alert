import { Button } from "@app/components/ui/button";
import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import { NOTIFICATION_LIMIT } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { pauseDateOf, pauseIsoOf } from "#/libs/alerts/pause-until.ts";
import { SETTINGS_FIELD_ID } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import type {
	TAlertSettingsForm,
	TAlertSettingsMeta,
} from "#/routes/_authenticated/alerts/_hooks/use-alert-settings-form.ts";

const MESSAGE = ALERTS_UI_MESSAGE.SETTINGS;

type TSettingsLimitFieldsProps = {
	form: TAlertSettingsForm["form"];
	meta: TAlertSettingsMeta;
};

export const SettingsLimitFields: FC<TSettingsLimitFieldsProps> = (
	props,
): ReactElement => (
	<div className="grid gap-4 sm:grid-cols-2">
		<props.form.Field name="dailyCap">
			{(field) => (
				<Field
					id={SETTINGS_FIELD_ID.DAILY_CAP}
					label={MESSAGE.DAILY_CAP}
					description={props.meta.capHint}
					errorMap={field.state.meta.errorMap}
				>
					{(control): ReactElement => (
						<Input
							{...control}
							type="number"
							inputMode="numeric"
							min={1}
							max={NOTIFICATION_LIMIT.DAILY_CAP_MAX}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) =>
								field.handleChange(Number(event.target.value))
							}
						/>
					)}
				</Field>
			)}
		</props.form.Field>
		<props.form.Field name="pausedUntil">
			{(field) => (
				<Field
					id={SETTINGS_FIELD_ID.PAUSE}
					label={MESSAGE.PAUSE_UNTIL}
					description={MESSAGE.PAUSE_UNTIL_HINT}
					errorMap={field.state.meta.errorMap}
				>
					{(control): ReactElement => (
						<div className="flex flex-wrap items-center gap-2">
							<Input
								{...control}
								type="date"
								className="min-w-0 flex-1"
								min={props.meta.today}
								value={pauseDateOf(field.state.value)}
								onBlur={field.handleBlur}
								onChange={(event) =>
									field.handleChange(pauseIsoOf(event.target.value))
								}
							/>
							{field.state.value !== null && (
								<Button
									type="button"
									variant="outline"
									onClick={() => field.handleChange(null)}
								>
									{MESSAGE.RESUME}
								</Button>
							)}
						</div>
					)}
				</Field>
			)}
		</props.form.Field>
	</div>
);
