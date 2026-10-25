import { Button } from "@app/components/ui/button";
import { orDash } from "@app/format";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TNotificationAdmin } from "@app/schemas";
import { RotateCcw } from "lucide-react";
import type { FC, ReactElement } from "react";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import {
	notificationStatusLabel,
	skipReasonLabel,
} from "#/routes/_authenticated/operations/_utils/notification-labels.ts";
import { notificationStatusTone } from "#/routes/_authenticated/operations/_utils/tone.ts";
import { useDeliveryRetry } from "#/routes/_authenticated/operations/deliveries/_hooks/use-deliveries.ts";

type TDeliveryCellProps = {
	notification: TNotificationAdmin;
};

export const DeliveryStatusCell: FC<TDeliveryCellProps> = (
	props,
): ReactElement => (
	<div className="flex flex-col items-start gap-1">
		<ToneBadge
			tone={notificationStatusTone(props.notification.status)}
			label={notificationStatusLabel(props.notification.status)}
		/>
		{props.notification.skipReason !== null && (
			<span className="text-xs text-muted-foreground">
				{skipReasonLabel(props.notification.skipReason)}
			</span>
		)}
	</div>
);

export const DeliveryOpportunityCell: FC<TDeliveryCellProps> = (
	props,
): ReactElement => (
	<div className="flex max-w-72 flex-col">
		<span className="truncate font-medium">
			{props.notification.opportunityTitle}
		</span>
		<span className="text-xs text-muted-foreground">
			{orDash(props.notification.organizationName)}
		</span>
	</div>
);

export const DeliveryRetryCell: FC<TDeliveryCellProps> = (
	props,
): ReactElement => {
	const retry = useDeliveryRetry(props.notification);

	return retry.visible ? (
		<Button
			variant="outline"
			size="sm"
			disabled={retry.pending}
			onClick={retry.onRetry}
		>
			<RotateCcw />
			{M.RETRY}
		</Button>
	) : (
		<span />
	);
};
