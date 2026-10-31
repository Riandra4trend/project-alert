import { WEB_QUERY } from "@app/contract";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
	type TUnsubscribeState,
	unsubscribeStateOf,
	unsubscribeTokenValid,
} from "#/libs/alerts/unsubscribe-state.ts";
import { useSession } from "#/libs/auth/use-session.ts";
import { orpc } from "#/libs/orpc/client.ts";

const unsubscribeRouteApi = getRouteApi("/unsubscribe/");

export type TUnsubscribeView = {
	state: TUnsubscribeState;
	signedIn: boolean;
};

export const useUnsubscribe = (): TUnsubscribeView => {
	const search = unsubscribeRouteApi.useSearch();
	const token = search[WEB_QUERY.TOKEN];
	const signedIn = useSession() !== null;
	const query = useQuery(
		orpc.notification.unsubscribe.queryOptions({
			input: { token: token ?? "" },
			enabled: unsubscribeTokenValid(token),
			staleTime: Number.POSITIVE_INFINITY,
			gcTime: Number.POSITIVE_INFINITY,
			retry: false,
			refetchOnWindowFocus: false,
			refetchOnReconnect: false,
		}),
	);

	return {
		state: unsubscribeStateOf({
			token,
			isError: query.isError,
			data: query.data,
		}),
		signedIn,
	};
};
