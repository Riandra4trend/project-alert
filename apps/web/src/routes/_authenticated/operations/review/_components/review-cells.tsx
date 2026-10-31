import { Badge } from "@app/components/ui/badge";
import { orDash } from "@app/format";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TOpportunityAdmin } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import { OpsActionsMenu } from "#/routes/_authenticated/operations/_components/ops-actions-menu.tsx";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import { qualityLabel } from "#/routes/_authenticated/operations/_utils/opportunity-labels.ts";
import { qualityTone } from "#/routes/_authenticated/operations/_utils/tone.ts";
import { useReviewRowActions } from "#/routes/_authenticated/operations/review/_hooks/use-review-row-actions.ts";

type TReviewCellProps = {
	item: TOpportunityAdmin;
};

export const ReviewTitleCell: FC<TReviewCellProps> = (props): ReactElement => (
	<div className="flex max-w-80 flex-col gap-1">
		<Link
			to="/opportunities/$opportunityId"
			params={{ opportunityId: props.item.id }}
			className="font-medium hover:underline"
		>
			{props.item.title}
		</Link>
		<span className="text-xs text-muted-foreground">
			{orDash(props.item.organizationName)}
		</span>
		<div className="flex flex-wrap gap-1">
			{props.item.hidden && <Badge variant="outline">{M.HIDDEN}</Badge>}
			{props.item.duplicateOfId !== null && (
				<Badge variant="outline">{M.DUPLICATE_BADGE}</Badge>
			)}
		</div>
	</div>
);

export const ReviewQualityCell: FC<TReviewCellProps> = (
	props,
): ReactElement => (
	<div className="flex flex-col items-start gap-1">
		<ToneBadge
			tone={qualityTone(props.item.quality)}
			label={qualityLabel(props.item.quality)}
		/>
		{!A.isEmpty(props.item.qualityIssues) && (
			<span
				className="text-xs text-muted-foreground"
				title={A.join(props.item.qualityIssues, ", ")}
			>
				{A.length(props.item.qualityIssues)} {M.ISSUES_COUNT}
			</span>
		)}
	</div>
);

export const ReviewActionsCell: FC<TReviewCellProps> = (
	props,
): ReactElement => {
	const row = useReviewRowActions(props.item);

	return (
		<>
			<OpsActionsMenu actions={row.actions} />
			<ConfirmDialog
				open={row.confirm.open}
				title={M.MODERATE_CONFIRM_TITLE}
				description={M.MODERATE_CONFIRM_DESCRIPTION}
				onOpenChange={row.confirm.onOpenChange}
				onConfirm={row.confirm.onConfirm}
			/>
		</>
	);
};
