import { z } from "zod";
import { subjectKindSchema } from "../entity/entity-enums.ts";
import {
	collectionModeSchema,
	queryParamSchema,
	sourceSettingKindSchema,
} from "./source-enums.ts";

export const SOURCE_CAPABILITY_LIMIT = {
	FRESHNESS_HOURS_MAX: 8760,
	RETENTION_DAYS_MAX: 3650,
	SETTING_KEY_MAX: 64,
	SETTING_TEXT_MAX: 200,
	SETTING_LIST_MAX: 200,
} as const;

export const sourceCapabilitiesSchema = z.object({
	mode: collectionModeSchema,
	produces: z.array(subjectKindSchema),
	queryParams: z.array(queryParamSchema),
	freshnessHours: z
		.number()
		.int()
		.min(1)
		.max(SOURCE_CAPABILITY_LIMIT.FRESHNESS_HOURS_MAX),
	retentionDays: z
		.number()
		.int()
		.min(1)
		.max(SOURCE_CAPABILITY_LIMIT.RETENTION_DAYS_MAX)
		.nullable(),
});
export type TSourceCapabilities = z.infer<typeof sourceCapabilitiesSchema>;

export const sourceSettingSchema = z.union([
	z.string().max(SOURCE_CAPABILITY_LIMIT.SETTING_TEXT_MAX),
	z.number(),
	z.boolean(),
	z
		.array(z.string().max(SOURCE_CAPABILITY_LIMIT.SETTING_TEXT_MAX))
		.max(SOURCE_CAPABILITY_LIMIT.SETTING_LIST_MAX),
]);
export type TSourceSetting = z.infer<typeof sourceSettingSchema>;

export const sourceEditableSettingSchema = z.object({
	key: z.string(),
	kind: sourceSettingKindSchema,
});
export type TSourceEditableSetting = z.infer<
	typeof sourceEditableSettingSchema
>;

export const sourceSettingsSchema = z.record(
	z.string().max(SOURCE_CAPABILITY_LIMIT.SETTING_KEY_MAX),
	sourceSettingSchema,
);
export type TSourceSettings = z.infer<typeof sourceSettingsSchema>;
