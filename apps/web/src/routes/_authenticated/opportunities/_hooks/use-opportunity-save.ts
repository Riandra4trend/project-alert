import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { match } from "ts-pattern";
import { isPlanForbidden } from "#/libs/opportunity/access-notice.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { invalidateKeys } from "#/libs/orpc/procedure-mutation.ts";

export type TOpportunitySave = {
	isPending: boolean;
	toggle: (opportunityId: string, saved: boolean) => void;
};

export const useSaveFailure = (): ((error: Error) => void) => {
	const navigate = useNavigate();
	return (error: Error): void => {
		match(isPlanForbidden(error))
			.with(true, () =>
				toast.error(OPPORTUNITY_UI_MESSAGE.LIMIT_REACHED, {
					description: error.message,
					action: {
						label: OPPORTUNITY_UI_MESSAGE.UPGRADE,
						onClick: (): void => void navigate({ to: "/billing" }),
					},
				}),
			)
			.otherwise(() => toast.error(error.message));
	};
};

export const useOpportunitySave = (): TOpportunitySave => {
	const queryClient = useQueryClient();
	const onError = useSaveFailure();
	const refresh = (): Promise<void> =>
		invalidateKeys(queryClient, [orpc.opportunity.key(), orpc.match.key()]);

	const add = useMutation(
		orpc.opportunity.saved.add.mutationOptions({
			onSuccess: (): Promise<void> => {
				toast.success(OPPORTUNITY_UI_MESSAGE.SAVED_TOAST);
				return refresh();
			},
			onError,
		}),
	);
	const remove = useMutation(
		orpc.opportunity.saved.remove.mutationOptions({
			onSuccess: (): Promise<void> => {
				toast.success(OPPORTUNITY_UI_MESSAGE.UNSAVED_TOAST);
				return refresh();
			},
			onError,
		}),
	);

	return {
		isPending: add.isPending || remove.isPending,
		toggle: (opportunityId: string, saved: boolean): void =>
			match(saved)
				.with(true, () => remove.mutate({ opportunityId }))
				.otherwise(() => add.mutate({ opportunityId })),
	};
};
