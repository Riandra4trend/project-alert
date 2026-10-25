import type { TEntitlements, TNotificationPreference } from "@app/schemas";
import { useQuery } from "@tanstack/react-query";
import { match, P } from "ts-pattern";
import { orpc } from "#/libs/orpc/client.ts";
import { LIST_VIEW } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import { useSubscriptionSummary } from "#/routes/_authenticated/alerts/_hooks/use-alert-matches.ts";

export type TAlertSettingsData =
	| {
			view: typeof LIST_VIEW.READY;
			preference: TNotificationPreference;
			entitlements: TEntitlements;
	  }
	| { view: typeof LIST_VIEW.PENDING | typeof LIST_VIEW.ERROR };

export const useAlertSettings = (): TAlertSettingsData => {
	const preference = useQuery(
		orpc.notification.preferences.queryOptions({ retry: false }),
	);
	const subscription = useSubscriptionSummary();

	return match({
		preference: preference.data,
		subscription: subscription.data,
		isError: preference.isError || subscription.isError,
	})
		.with(
			{ preference: P.nonNullable, subscription: P.nonNullable },
			(state): TAlertSettingsData => ({
				view: LIST_VIEW.READY,
				preference: state.preference,
				entitlements: state.subscription.entitlements,
			}),
		)
		.with(
			{ isError: true },
			(): TAlertSettingsData => ({ view: LIST_VIEW.ERROR }),
		)
		.otherwise((): TAlertSettingsData => ({ view: LIST_VIEW.PENDING }));
};
