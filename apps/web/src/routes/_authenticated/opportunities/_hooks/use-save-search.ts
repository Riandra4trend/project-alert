import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import {
	savedSearchCreateInputSchema,
	type TOpportunityListInput,
} from "@app/schemas";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import type { z } from "zod";
import type { TFormHook, TSchemaForm } from "#/libs/forms/form-hook.ts";
import {
	type TListingKind,
	toListingFilters,
} from "#/libs/opportunity/listing-search.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { invalidateKeys } from "#/libs/orpc/procedure-mutation.ts";
import { useSaveFailure } from "#/routes/_authenticated/opportunities/_hooks/use-opportunity-save.ts";

const saveSearchFormSchema = savedSearchCreateInputSchema.pick({ name: true });

type TSaveSearchValues = z.input<typeof saveSearchFormSchema>;

export type TSaveSearch = TFormHook<
	TSchemaForm<TSaveSearchValues, typeof saveSearchFormSchema>
> & {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
};

export const useSaveSearch = (
	kind: TListingKind,
	search: TOpportunityListInput,
): TSaveSearch => {
	const [open, setOpen] = useState(false);
	const queryClient = useQueryClient();
	const onError = useSaveFailure();
	const create = useMutation(
		orpc.opportunity.searches.create.mutationOptions({
			onSuccess: (): Promise<void> => {
				toast.success(OPPORTUNITY_UI_MESSAGE.SAVE_SEARCH_SAVED);
				setOpen(false);
				return invalidateKeys(queryClient, [orpc.opportunity.searches.key()]);
			},
			onError,
		}),
	);

	const defaultValues: TSaveSearchValues = { name: search.search ?? "" };
	const form = useForm({
		defaultValues,
		validators: {
			onBlur: saveSearchFormSchema,
			onSubmit: saveSearchFormSchema,
		},
		onSubmit: ({ value }): void =>
			create.mutate({
				name: value.name.trim(),
				filters: toListingFilters(kind, search),
			}),
	});

	const onSubmit = (event: FormEvent): void => {
		event.preventDefault();
		event.stopPropagation();
		void form.handleSubmit();
	};

	return {
		form,
		onSubmit,
		open,
		onOpenChange: (next: boolean): void => {
			form.reset(defaultValues);
			setOpen(next);
		},
		isPending: create.isPending,
	};
};
