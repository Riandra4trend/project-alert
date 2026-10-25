import { BILLING_UI_MESSAGE } from "@app/messages";
import type { TPlan } from "@app/schemas";
import {
	type QueryKey,
	type UseMutationResult,
	useMutation,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { toastError } from "#/libs/orpc/toast-error.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";
import {
	type TConfirmedAction,
	useConfirmedAction,
} from "#/routes/_authenticated/_hooks/use-confirmed-action.ts";

type TSubscriptionIn = TClientInputs["subscription"];
type TSubscriptionOut = TClientOutputs["subscription"];
type TSubscriptionErr = TClientErrors["subscription"];

const subscriptionKeys = (): readonly QueryKey[] => [orpc.subscription.key()];

export type TBillingActions = {
	startTrial: (plan: TPlan) => void;
	upgrade: (plan: TPlan) => void;
	cancel: TConfirmedAction<undefined>;
	resume: () => void;
	busy: boolean;
};

const useCheckout = (): UseMutationResult<
	TSubscriptionOut["checkout"],
	TSubscriptionErr["checkout"],
	TSubscriptionIn["checkout"]
> =>
	useMutation(
		orpc.subscription.checkout.mutationOptions({
			mutationKey: orpc.subscription.checkout.mutationKey(),
			onSuccess: (session): void => {
				toast.success(BILLING_UI_MESSAGE.CHECKOUT_REDIRECT);
				window.location.assign(session.checkoutUrl);
			},
			onError: toastError,
		}),
	);

export const useBillingActions = (): TBillingActions => {
	const startTrial = useProcedureMutation(orpc.subscription.startTrial, {
		message: BILLING_UI_MESSAGE.TRIAL_STARTED,
		invalidates: subscriptionKeys(),
	});
	const cancel = useProcedureMutation(orpc.subscription.cancel, {
		message: BILLING_UI_MESSAGE.CANCELED,
		invalidates: subscriptionKeys(),
	});
	const resume = useProcedureMutation(orpc.subscription.resume, {
		message: BILLING_UI_MESSAGE.RESUMED,
		invalidates: subscriptionKeys(),
	});
	const checkout = useCheckout();
	const confirmCancel = useConfirmedAction<undefined>((): void =>
		cancel.mutate(undefined),
	);

	return {
		startTrial: (plan): void => startTrial.mutate({ planCode: plan.code }),
		upgrade: (plan): void => checkout.mutate({ planCode: plan.code }),
		cancel: confirmCancel,
		resume: (): void => resume.mutate(undefined),
		busy:
			startTrial.isPending ||
			cancel.isPending ||
			resume.isPending ||
			checkout.isPending,
	};
};
