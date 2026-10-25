import { ALERTS_UI_MESSAGE } from "@app/messages";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { frequencyOf } from "#/libs/alerts/frequency-options.ts";
import {
	HOUR_OPTIONS,
	showsDigestHour,
	showsWeekday,
	WEEKDAY_OPTIONS,
} from "#/libs/alerts/schedule-options.ts";
import { SettingsSelect } from "#/routes/_authenticated/alerts/_components/settings-select.tsx";
import { SETTINGS_FIELD_ID } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import type {
	TAlertSettingsForm,
	TAlertSettingsMeta,
} from "#/routes/_authenticated/alerts/_hooks/use-alert-settings-form.ts";

const MESSAGE = ALERTS_UI_MESSAGE.SETTINGS;

type TSettingsScheduleFieldsProps = {
	form: TAlertSettingsForm["form"];
	meta: TAlertSettingsMeta;
};

export const SettingsScheduleFields: FC<TSettingsScheduleFieldsProps> = (
	props,
): ReactElement => (
	<div className="grid gap-4 sm:grid-cols-2">
		<props.form.Field name="frequency">
			{(field) => (
				<SettingsSelect
					id={SETTINGS_FIELD_ID.FREQUENCY}
					label={MESSAGE.FREQUENCY}
					value={field.state.value}
					options={props.meta.frequencies}
					onChange={(value) => field.handleChange(frequencyOf(value))}
					description={
						props.meta.instantLocked ? (
							<>
								{MESSAGE.INSTANT_LOCKED}{" "}
								<Link to="/billing" className="text-primary underline">
									{MESSAGE.INSTANT_UPGRADE}
								</Link>
							</>
						) : undefined
					}
				/>
			)}
		</props.form.Field>
		<props.form.Field name="timezone">
			{(field) => (
				<SettingsSelect
					id={SETTINGS_FIELD_ID.TIMEZONE}
					label={MESSAGE.TIMEZONE}
					value={field.state.value}
					options={props.meta.timezonesFor(field.state.value)}
					onChange={field.handleChange}
				/>
			)}
		</props.form.Field>
		<props.form.Subscribe selector={(state) => state.values.frequency}>
			{(frequency) => (
				<>
					{showsDigestHour(frequency) && (
						<props.form.Field name="digestHour">
							{(field) => (
								<SettingsSelect
									id={SETTINGS_FIELD_ID.HOUR}
									label={MESSAGE.DIGEST_HOUR}
									description={MESSAGE.DIGEST_HOUR_HINT}
									value={String(field.state.value)}
									options={HOUR_OPTIONS}
									onChange={(value) => field.handleChange(Number(value))}
								/>
							)}
						</props.form.Field>
					)}
					{showsWeekday(frequency) && (
						<props.form.Field name="digestWeekday">
							{(field) => (
								<SettingsSelect
									id={SETTINGS_FIELD_ID.WEEKDAY}
									label={MESSAGE.WEEKDAY}
									value={String(field.state.value)}
									options={WEEKDAY_OPTIONS}
									onChange={(value) => field.handleChange(Number(value))}
								/>
							)}
						</props.form.Field>
					)}
				</>
			)}
		</props.form.Subscribe>
	</div>
);
