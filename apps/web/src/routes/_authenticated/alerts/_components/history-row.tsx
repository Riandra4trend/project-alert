import { Badge } from "@app/components/ui/badge";
import { Card, CardContent } from "@app/components/ui/card";
import { formatDateTime } from "@app/format";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import type { TNotification } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import {
	skipReasonText,
	statusLabel,
	statusTone,
} from "#/libs/alerts/history-display.ts";
import { scoreLabel } from "#/libs/alerts/match-display.ts";
import { organizationLabel } from "#/libs/opportunity/summary-labels.ts";
import { STATUS_TONE_CLASS } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import { TypeBadge } from "#/routes/_authenticated/opportunities/_components/opportunity-badges.tsx";

const MESSAGE = ALERTS_UI_MESSAGE.HISTORY;

type THistoryRowProps = {
	item: TNotification;
};

export const HistoryRow: FC<THistoryRowProps> = (props): ReactElement => {
	const skipped = skipReasonText(props.item.skipReason);

	return (
		<Card className="py-4">
			<CardContent className="flex flex-col gap-3 px-4">
				<div className="flex flex-wrap items-center gap-2">
					<TypeBadge type={props.item.opportunityType} />
					<Badge
						variant="outline"
						className={STATUS_TONE_CLASS[statusTone(props.item.status)]}
					>
						{statusLabel(props.item.status)}
					</Badge>
					<Badge variant="outline" className="text-muted-foreground">
						{MESSAGE.KIND_LABEL[props.item.kind]}
					</Badge>
				</div>
				<div className="flex min-w-0 flex-col gap-1">
					<Link
						to="/opportunities/$opportunityId"
						params={{ opportunityId: props.item.opportunityId }}
						className="font-medium break-words hover:underline"
					>
						{props.item.opportunityTitle}
					</Link>
					<p className="text-sm text-muted-foreground">
						{organizationLabel(props.item.organizationName)}
					</p>
					{skipped !== null && (
						<p className="text-sm text-muted-foreground">{skipped}</p>
					)}
				</div>
				<dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
					{props.item.score !== null && (
						<div className="flex gap-2">
							<dt className="text-muted-foreground">{MESSAGE.SCORE}</dt>
							<dd className="tabular-nums">{scoreLabel(props.item.score)}</dd>
						</div>
					)}
					<div className="flex gap-2">
						<dt className="text-muted-foreground">{MESSAGE.CREATED}</dt>
						<dd>{formatDateTime(props.item.createdAt)}</dd>
					</div>
					<div className="flex gap-2">
						<dt className="text-muted-foreground">{MESSAGE.SENT}</dt>
						<dd>
							{props.item.sentAt === null
								? MESSAGE.NOT_SENT
								: formatDateTime(props.item.sentAt)}
						</dd>
					</div>
				</dl>
			</CardContent>
		</Card>
	);
};
