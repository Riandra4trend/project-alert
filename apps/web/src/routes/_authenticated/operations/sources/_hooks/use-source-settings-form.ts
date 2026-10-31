import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import { type TSource, sourceUpdateInputSchema } from "@app/schemas";
import type { z } from "zod";
import {
	type TConfirmedForm,
	useConfirmedForm,
} from "#/routes/_authenticated/_hooks/use-confirmed-form.ts";
import { useSourceUpdate } from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";

export const sourceSettingsSchema = sourceUpdateInputSchema
	.pick({
		intervalMinutes: true,
		maxPages: true,
		maxRecords: true,
		concurrency: true,
		rateLimitPerMinute: true,
		timeoutMs: true,
		failureThreshold: true,
	})
	.required();

export type TSourceSettingsValues = z.input<typeof sourceSettingsSchema>;

export type TSourceSettingsField = keyof TSourceSettingsValues;

type TSourceSettingsForm = TConfirmedForm<
	TSourceSettingsValues,
	typeof sourceSettingsSchema
> & {
	isPending: boolean;
};

export const sourceSettingsOf = (source: TSource): TSourceSettingsValues => ({
	intervalMinutes: source.intervalMinutes,
	maxPages: source.maxPages,
	maxRecords: source.maxRecords,
	concurrency: source.concurrency,
	rateLimitPerMinute: source.rateLimitPerMinute,
	timeoutMs: source.timeoutMs,
	failureThreshold: source.failureThreshold,
});

export const useSourceSettingsForm = (source: TSource): TSourceSettingsForm => {
	const update = useSourceUpdate(OPERATIONS_UI_MESSAGE.SETTINGS_SAVED);
	const confirmed = useConfirmedForm({
		defaultValues: sourceSettingsOf(source),
		schema: sourceSettingsSchema,
		run: (value): void => update.mutate({ id: source.id, ...value }),
	});

	return { ...confirmed, isPending: update.isPending };
};
