import { Badge } from "@app/components/ui/badge";
import type { TSubscriptionStatus } from "@app/schemas";
import type { FC, ReactElement } from "react";
import {
	subscriptionStatusLabel,
	subscriptionStatusTone,
} from "#/libs/subscription/status-label.ts";

type TSubscriptionStatusBadgeProps = {
	status: TSubscriptionStatus | null;
};

export const SubscriptionStatusBadge: FC<TSubscriptionStatusBadgeProps> = (
	props,
): ReactElement => (
	<Badge variant={subscriptionStatusTone(props.status)}>
		{subscriptionStatusLabel(props.status)}
	</Badge>
);
