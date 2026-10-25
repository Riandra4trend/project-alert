import { PROFILE_UI_MESSAGE } from "@app/messages";
import {
	type UseMutationResult,
	type UseSuspenseQueryOptions,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";
import {
	completenessTip,
	type TCompletenessTip,
} from "#/libs/profile/completeness-tip.ts";

type TProfileIn = TClientInputs["profile"];
type TProfileOut = TClientOutputs["profile"];
type TProfileErr = TClientErrors["profile"];

export type TProfileView = {
	profile: TProfileOut["get"];
	tip: TCompletenessTip | null;
};

export const profileGetOptions = (): UseSuspenseQueryOptions<
	TProfileOut["get"],
	TProfileErr["get"]
> => suspenseQueryOptionsFor(orpc.profile.get, undefined);

export const useProfileView = (): TProfileView => {
	const { data } = useSuspenseQuery(profileGetOptions());
	return { profile: data, tip: completenessTip(data) };
};

export const useProfileUpdate = (): UseMutationResult<
	TProfileOut["update"],
	TProfileErr["update"],
	TProfileIn["update"]
> =>
	useProcedureMutation(orpc.profile.update, {
		message: PROFILE_UI_MESSAGE.SAVED,
		invalidates: [orpc.profile.key()],
	});
