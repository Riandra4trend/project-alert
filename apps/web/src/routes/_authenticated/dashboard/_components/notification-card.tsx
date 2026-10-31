import { ALERT_FREQUENCY_LABEL, DASHBOARD_MESSAGE } from "@app/messages";
import type { TNotificationPreference } from "@app/schemas";
import { Mail } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { useRenderNow } from "#/routes/_authenticated/billing/_hooks/use-subscription.ts";
import { CardLink } from "#/routes/_authenticated/dashboard/_components/card-link.tsx";
import {
	CardFailure,
	CardPending,
	DashboardCard,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { StatList } from "#/routes/_authenticated/dashboard/_components/stat-list.tsx";
import { useNotificationPreferences } from "#/routes/_authenticated/dashboard/_hooks/use-dashboard.ts";
import {
	onOffLabel,
	pausedLabel,
} from "#/routes/_authenticated/dashboard/_utils/dashboard-labels.ts";

type TNotificationDetailsProps = {
	preferences: TNotificationPreference;
	now: Date;
};

const NotificationDetails: FC<TNotificationDetailsProps> = (
	props,
): ReactElement => (
	<>
		<StatList
			items={[
				{
					label: DASHBOARD_MESSAGE.EMAIL,
					value: onOffLabel(props.preferences.emailEnabled),
				},
				{
					label: DASHBOARD_MESSAGE.FREQUENCY,
					value: ALERT_FREQUENCY_LABEL[props.preferences.frequency],
				},
				{
					label: DASHBOARD_MESSAGE.PAUSED_UNTIL,
					value: pausedLabel(props.preferences.pausedUntil, props.now),
				},
			]}
		/>
		{!props.preferences.emailEnabled && (
			<p className="text-sm text-muted-foreground">
				{DASHBOARD_MESSAGE.EMAIL_OFF_ACTION}
			</p>
		)}
	</>
);

export const NotificationCard: FC = (): ReactElement => {
	const query = useNotificationPreferences();
	const now = useRenderNow();

	return (
		<DashboardCard
			title={DASHBOARD_MESSAGE.NOTIFICATIONS}
			icon={Mail}
			action={<CardLink to="/alerts" label={DASHBOARD_MESSAGE.MANAGE_ALERTS} />}
		>
			{match(query)
				.with({ isSuccess: true }, (result) => (
					<NotificationDetails preferences={result.data} now={now} />
				))
				.with({ isError: true }, (result) => (
					<CardFailure onRetry={(): void => void result.refetch()} />
				))
				.otherwise(() => (
					<CardPending />
				))}
		</DashboardCard>
	);
};
