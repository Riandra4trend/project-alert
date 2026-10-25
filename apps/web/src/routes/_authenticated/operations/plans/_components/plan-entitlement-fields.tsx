import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { ALERT_FREQUENCY, NOTIFICATION_CHANNEL } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { NumberField } from "#/routes/_authenticated/operations/_components/number-field.tsx";
import {
	CheckGroupField,
	SwitchField,
} from "#/routes/_authenticated/operations/_components/toggle-field.tsx";
import {
	enumOptions,
	enumValuesOf,
} from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import {
	alertFrequencyLabel,
	channelLabel,
} from "#/routes/_authenticated/operations/_utils/notification-labels.ts";
import type { TPlanForm } from "#/routes/_authenticated/operations/plans/_hooks/use-plans.ts";

type TPlanEntitlementFieldsProps = {
	form: TPlanForm["form"];
	idPrefix: string;
};

const FREQUENCY_OPTIONS = enumOptions(ALERT_FREQUENCY, alertFrequencyLabel);
const CHANNEL_OPTIONS = enumOptions(NOTIFICATION_CHANNEL, channelLabel);

export const PlanEntitlementFields: FC<TPlanEntitlementFieldsProps> = (
	props,
): ReactElement => {
	const form = props.form;
	const id = (name: string): string => `${props.idPrefix}-${name}`;

	return (
		<div className="grid gap-6 sm:grid-cols-2">
			<div className="flex flex-col gap-3">
				<form.Field name="entitlements.alerts">
					{(field) => (
						<SwitchField
							id={id(field.name)}
							label={M.FIELD_ALERTS}
							checked={field.state.value}
							onChange={field.handleChange}
						/>
					)}
				</form.Field>
				<form.Field name="entitlements.instantAlerts">
					{(field) => (
						<SwitchField
							id={id(field.name)}
							label={M.FIELD_INSTANT_ALERTS}
							checked={field.state.value}
							onChange={field.handleChange}
						/>
					)}
				</form.Field>
				<form.Field name="entitlements.matchExplanations">
					{(field) => (
						<SwitchField
							id={id(field.name)}
							label={M.FIELD_MATCH_EXPLANATIONS}
							checked={field.state.value}
							onChange={field.handleChange}
						/>
					)}
				</form.Field>
			</div>
			<div className="grid grid-cols-2 gap-4">
				<form.Field name="entitlements.alertFrequencies">
					{(field) => (
						<CheckGroupField
							id={id(field.name)}
							label={M.FIELD_FREQUENCIES}
							options={FREQUENCY_OPTIONS}
							values={field.state.value}
							onChange={(values) =>
								field.handleChange(enumValuesOf(ALERT_FREQUENCY, values))
							}
						/>
					)}
				</form.Field>
				<form.Field name="entitlements.channels">
					{(field) => (
						<CheckGroupField
							id={id(field.name)}
							label={M.FIELD_CHANNELS}
							options={CHANNEL_OPTIONS}
							values={field.state.value}
							onChange={(values) =>
								field.handleChange(enumValuesOf(NOTIFICATION_CHANNEL, values))
							}
						/>
					)}
				</form.Field>
			</div>
			<form.Field name="entitlements.maxSavedOpportunities">
				{(field) => (
					<NumberField
						id={id(field.name)}
						label={M.FIELD_MAX_SAVED}
						hint={M.FIELD_MAX_SAVED_HINT}
						min={0}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={field.handleChange}
					/>
				)}
			</form.Field>
			<form.Field name="entitlements.maxSavedSearches">
				{(field) => (
					<NumberField
						id={id(field.name)}
						label={M.FIELD_MAX_SAVED_SEARCHES}
						min={0}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={(value) => field.handleChange(value ?? Number.NaN)}
					/>
				)}
			</form.Field>
			<form.Field name="entitlements.listingDelayHours">
				{(field) => (
					<NumberField
						id={id(field.name)}
						label={M.FIELD_LISTING_DELAY}
						min={0}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={(value) => field.handleChange(value ?? Number.NaN)}
					/>
				)}
			</form.Field>
			<form.Field name="entitlements.dailyAlertCap">
				{(field) => (
					<NumberField
						id={id(field.name)}
						label={M.FIELD_DAILY_CAP}
						min={0}
						value={field.state.value}
						errors={field.state.meta.errors}
						onBlur={field.handleBlur}
						onChange={(value) => field.handleChange(value ?? Number.NaN)}
					/>
				)}
			</form.Field>
		</div>
	);
};
