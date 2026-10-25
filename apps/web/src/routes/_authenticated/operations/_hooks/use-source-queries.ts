import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import type { TSourceRunListInput } from "@app/schemas";
import {
	type UseMutationResult,
	type UseSuspenseQueryOptions,
	type UseSuspenseQueryResult,
	useMutation,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { orpc } from "#/libs/orpc/client.ts";
import {
	invalidateKeys,
	useProcedureMutation,
} from "#/libs/orpc/procedure-mutation.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import { toastError } from "#/libs/orpc/toast-error.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";

type TSourceIn = TClientInputs["source"];
type TSourceOut = TClientOutputs["source"];
type TSourceErr = TClientErrors["source"];

export const sourceListOptions = (): UseSuspenseQueryOptions<
	TSourceOut["list"],
	TSourceErr["list"]
> => suspenseQueryOptionsFor(orpc.source.list, undefined);

export const useSourceList = (): UseSuspenseQueryResult<
	TSourceOut["list"],
	TSourceErr["list"]
> => useSuspenseQuery(sourceListOptions());

export const sourceGetOptions = (
	id: string,
): UseSuspenseQueryOptions<TSourceOut["get"], TSourceErr["get"]> =>
	suspenseQueryOptionsFor(orpc.source.get, { id });

export const sourceRunsOptions = (
	input: TSourceRunListInput,
): UseSuspenseQueryOptions<TSourceOut["runs"], TSourceErr["runs"]> =>
	suspenseQueryOptionsFor(orpc.source.runs, input);

export const useSourceUpdate = (
	message: string,
): UseMutationResult<
	TSourceOut["update"],
	TSourceErr["update"],
	TSourceIn["update"]
> =>
	useProcedureMutation(orpc.source.update, {
		message,
		invalidates: [orpc.source.key()],
	});

export const useSourceRun = (): UseMutationResult<
	TSourceOut["run"],
	TSourceErr["run"],
	TSourceIn["run"]
> => {
	const queryClient = useQueryClient();

	return useMutation(
		orpc.source.run.mutationOptions({
			mutationKey: orpc.source.run.mutationKey(),
			onSuccess: (run): Promise<void> => {
				toast.success(OPERATIONS_UI_MESSAGE.RUN_QUEUED, {
					description: `${run.sourceName} ${run.id}`,
				});
				return invalidateKeys(queryClient, [orpc.source.key()]);
			},
			onError: toastError,
		}),
	);
};
