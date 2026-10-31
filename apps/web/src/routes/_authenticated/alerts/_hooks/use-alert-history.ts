import type { TNotificationList } from "@app/schemas";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { match, P } from "ts-pattern";
import { toHistoryInput } from "#/libs/alerts/alerts-search.ts";
import { orpc } from "#/libs/orpc/client.ts";
import { LIST_VIEW } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import { useAlertsSearch } from "#/routes/_authenticated/alerts/_hooks/use-alerts-search.ts";

export type TAlertHistory =
	| { view: typeof LIST_VIEW.READY; list: TNotificationList; now: Date }
	| { view: typeof LIST_VIEW.PENDING | typeof LIST_VIEW.ERROR };

export const useAlertHistory = (): TAlertHistory => {
	const search = useAlertsSearch();
	const [now] = useState((): Date => new Date());
	const list = useQuery(
		orpc.notification.history.queryOptions({
			input: toHistoryInput(search),
			retry: false,
			placeholderData: keepPreviousData,
		}),
	);

	return match({ data: list.data, isError: list.isError })
		.with(
			{ data: P.nonNullable },
			(state): TAlertHistory => ({
				view: LIST_VIEW.READY,
				list: state.data,
				now,
			}),
		)
		.with({ isError: true }, (): TAlertHistory => ({ view: LIST_VIEW.ERROR }))
		.otherwise((): TAlertHistory => ({ view: LIST_VIEW.PENDING }));
};
