import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { SOURCE_CONFIG_FIELD as F, SOURCE_LIMIT } from "@app/schemas";
import type { TSourceSettingsField } from "#/routes/_authenticated/operations/sources/_hooks/use-source-settings-form.ts";

export type TSourceSettingField = {
	name: TSourceSettingsField;
	label: string;
	min: number;
	max: number;
};

export const SOURCE_SETTING_FIELDS: readonly TSourceSettingField[] = [
	{
		name: F.INTERVAL_MINUTES,
		label: M.FIELD_INTERVAL,
		min: SOURCE_LIMIT.INTERVAL_MIN,
		max: SOURCE_LIMIT.INTERVAL_MAX,
	},
	{
		name: F.MAX_PAGES,
		label: M.FIELD_MAX_PAGES,
		min: 1,
		max: SOURCE_LIMIT.PAGES_MAX,
	},
	{
		name: F.MAX_RECORDS,
		label: M.FIELD_MAX_RECORDS,
		min: 1,
		max: SOURCE_LIMIT.RECORDS_MAX,
	},
	{
		name: F.CONCURRENCY,
		label: M.FIELD_CONCURRENCY,
		min: 1,
		max: SOURCE_LIMIT.CONCURRENCY_MAX,
	},
	{
		name: F.RATE_LIMIT_PER_MINUTE,
		label: M.FIELD_RATE,
		min: 1,
		max: SOURCE_LIMIT.RATE_PER_MINUTE_MAX,
	},
	{
		name: F.TIMEOUT_MS,
		label: M.FIELD_TIMEOUT,
		min: SOURCE_LIMIT.TIMEOUT_MIN_MS,
		max: SOURCE_LIMIT.TIMEOUT_MAX_MS,
	},
	{
		name: F.FAILURE_THRESHOLD,
		label: M.FIELD_FAILURE_THRESHOLD,
		min: 1,
		max: SOURCE_LIMIT.FAILURE_THRESHOLD_MAX,
	},
];
