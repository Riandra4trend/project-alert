import type { TCareerProfile } from "@app/schemas";
import { useForm } from "@tanstack/react-form";
import type { FormEvent } from "react";
import { match, P } from "ts-pattern";
import type { TFormHook, TSchemaForm } from "#/libs/forms/form-hook.ts";
import {
	profileFormSchema,
	type TProfileFormValues,
} from "#/libs/profile/profile-form-schema.ts";
import {
	toFormValues,
	toUpdateInput,
} from "#/libs/profile/profile-form-values.ts";
import { useProfileUpdate } from "#/routes/_authenticated/profile/_hooks/use-profile.ts";

export type TProfileForm = TSchemaForm<
	TProfileFormValues,
	typeof profileFormSchema
>;

export type TProfileFormSectionProps = {
	form: TProfileForm;
};

export const useCareerProfileForm = (
	profile: TCareerProfile,
): TFormHook<TProfileForm> => {
	const update = useProfileUpdate();

	const form = useForm({
		defaultValues: toFormValues(profile),
		validators: {
			onBlur: profileFormSchema,
			onSubmit: profileFormSchema,
		},
		onSubmit: async ({ value, formApi }): Promise<void> => {
			const saved = await update
				.mutateAsync(toUpdateInput(value))
				.catch((): null => null);
			match(saved)
				.with(P.nullish, (): void => undefined)
				.otherwise((next): void => formApi.reset(toFormValues(next)));
		},
	});

	const onSubmit = (event: FormEvent): void => {
		event.preventDefault();
		void form.handleSubmit();
	};

	return { form, onSubmit };
};
