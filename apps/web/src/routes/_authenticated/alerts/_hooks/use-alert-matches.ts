import { ALERTS_UI_MESSAGE } from "@app/messages";
import type {
	TMatchFeedback,
	TMatchList,
	TSubscriptionSummary,
} from "@app/schemas";
import {
	keepPreviousData,
	type UseQueryResult,
	useQuery,
} from "@tanstack/react-query";
import { useState } from "react";
import { match, P } from "ts-pattern";
import { toMatchListInput } from "#/libs/alerts/alerts-search.ts";
import { feedbackNext } from "#/libs/alerts/match-display.ts";
import { isPlanForbidden } from "#/libs/opportunity/access-notice.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { LIST_VIEW } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import { useAlertsSearch } from "#/routes/_authenticated/alerts/_hooks/use-alerts-search.ts";

export type TAlertMatches =
	| { view: typeof LIST_VIEW.READY; list: TMatchList; now: Date }
	| {
			view:
				| typeof LIST_VIEW.PENDING
				| typeof LIST_VIEW.ERROR
				| typeof LIST_VIEW.LOCKED;
	  };

export type TMatchFeedbackControl = {
	pending: boolean;
	onFeedback: (
		id: string,
		current: TMatchFeedback | null,
		clicked: TMatchFeedback,
	) => void;
};

export const useSubscriptionSummary =
	(): UseQueryResult<TSubscriptionSummary> =>
		useQuery(orpc.subscription.me.queryOptions());

const viewOf = (
	locked: boolean,
	list: UseQueryResult<TMatchList>,
	now: Date,
): TAlertMatches =>
	match({ locked, data: list.data, isError: list.isError })
		.with({ locked: true }, (): TAlertMatches => ({ view: LIST_VIEW.LOCKED }))
		.with(
			{ data: P.nonNullable },
			(state): TAlertMatches => ({
				view: LIST_VIEW.READY,
				list: state.data,
				now,
			}),
		)
		.with({ isError: true }, (): TAlertMatches => ({ view: LIST_VIEW.ERROR }))
		.otherwise((): TAlertMatches => ({ view: LIST_VIEW.PENDING }));

export const useAlertMatches = (): TAlertMatches => {
	const search = useAlertsSearch();
	const [now] = useState((): Date => new Date());
	const subscription = useSubscriptionSummary();
	const entitled = subscription.data?.entitlements.alerts !== false;
	const list = useQuery(
		orpc.match.list.queryOptions({
			input: toMatchListInput(search),
			enabled: entitled,
			retry: false,
			placeholderData: keepPreviousData,
		}),
	);
	const locked = !entitled || isPlanForbidden(list.error);
	return viewOf(locked, list, now);
};

export const useMatchFeedback = (): TMatchFeedbackControl => {
	const mutation = useProcedureMutation(orpc.match.feedback, {
		message: ALERTS_UI_MESSAGE.MATCHES.FEEDBACK_SAVED,
		invalidates: [orpc.match.key()],
	});

	return {
		pending: mutation.isPending,
		onFeedback: (id, current, clicked): void =>
			mutation.mutate({ id, feedback: feedbackNext(current, clicked) }),
	};
};
