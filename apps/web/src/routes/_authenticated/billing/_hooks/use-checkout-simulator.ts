import { BILLING_UI_MESSAGE } from "@app/messages";
import { CHECKOUT_OUTCOME, type TCheckoutOutcome } from "@app/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { match } from "ts-pattern";
import { orpc } from "#/libs/orpc/client.ts";
import { invalidateKeys } from "#/libs/orpc/procedure-mutation.ts";
import { toastError } from "#/libs/orpc/toast-error.ts";

export type TCheckoutSimulator = {
	complete: (outcome: TCheckoutOutcome) => void;
	busy: boolean;
};

const announceOutcome = (outcome: TCheckoutOutcome): void =>
	match(outcome)
		.with(CHECKOUT_OUTCOME.SUCCEEDED, (): void => {
			toast.success(BILLING_UI_MESSAGE.CHECKOUT.SUCCEEDED);
		})
		.with(CHECKOUT_OUTCOME.FAILED, (): void => {
			toast.error(BILLING_UI_MESSAGE.CHECKOUT.FAILED);
		})
		.exhaustive();

export const useCheckoutSimulator = (sessionId: string): TCheckoutSimulator => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const backToBilling = async (): Promise<void> => {
		await invalidateKeys(queryClient, [orpc.subscription.key()]);
		await navigate({ to: "/billing" });
	};
	const mutation = useMutation(
		orpc.subscription.completeCheckout.mutationOptions({
			mutationKey: orpc.subscription.completeCheckout.mutationKey(),
			onSuccess: (_summary, input): Promise<void> => {
				announceOutcome(input.outcome);
				return backToBilling();
			},
			onError: (error): Promise<void> => {
				toastError(error);
				return backToBilling();
			},
		}),
	);

	return {
		complete: (outcome): void => mutation.mutate({ sessionId, outcome }),
		busy: mutation.isPending,
	};
};
