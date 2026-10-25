import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import {
	planUpdateInputSchema,
	type TPlan,
	type TPlanList,
} from "@app/schemas";
import {
	type UseSuspenseQueryOptions,
	useSuspenseQuery,
} from "@tanstack/react-query";
import type { z } from "zod";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type { TClientErrors, TClientOutputs } from "#/libs/orpc/types.ts";
import {
	type TConfirmedForm,
	useConfirmedForm,
} from "#/routes/_authenticated/_hooks/use-confirmed-form.ts";

type TSubscriptionOut = TClientOutputs["subscription"];
type TSubscriptionErr = TClientErrors["subscription"];

export const planListOptions = (): UseSuspenseQueryOptions<
	TSubscriptionOut["adminPlans"],
	TSubscriptionErr["adminPlans"]
> => suspenseQueryOptionsFor(orpc.subscription.adminPlans, undefined);

export const usePlanList = (): TPlanList =>
	useSuspenseQuery(planListOptions()).data;

export const planFormSchema = planUpdateInputSchema
	.omit({ code: true })
	.required();

export type TPlanFormValues = z.input<typeof planFormSchema>;

export const planFormValuesOf = (plan: TPlan): TPlanFormValues => ({
	name: plan.name,
	description: plan.description,
	priceCents: plan.priceCents,
	trialDays: plan.trialDays,
	active: plan.active,
	entitlements: plan.entitlements,
});

export type TPlanForm = TConfirmedForm<
	TPlanFormValues,
	typeof planFormSchema
> & {
	isPending: boolean;
};

export const usePlanForm = (plan: TPlan): TPlanForm => {
	const update = useProcedureMutation(orpc.subscription.updatePlan, {
		message: OPERATIONS_UI_MESSAGE.PLAN_SAVED,
		invalidates: [orpc.subscription.key()],
	});
	const confirmed = useConfirmedForm({
		defaultValues: planFormValuesOf(plan),
		schema: planFormSchema,
		run: (value): void => update.mutate({ code: plan.code, ...value }),
	});

	return { ...confirmed, isPending: update.isPending };
};
