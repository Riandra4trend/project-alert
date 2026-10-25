import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import {
	OPPORTUNITY_MODERATION,
	type TOpportunityAdmin,
	type TOpportunityModeration,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { useNavigate } from "@tanstack/react-router";
import {
	CheckCircle2,
	Eye,
	EyeOff,
	ExternalLink,
	Link2Off,
	type LucideIcon,
	XCircle,
} from "lucide-react";
import { match } from "ts-pattern";
import {
	type TConfirmedAction,
	useConfirmedAction,
} from "#/routes/_authenticated/_hooks/use-confirmed-action.ts";
import {
	OPS_ACTION,
	type TOpsAction,
	type TOpsActionId,
} from "#/routes/_authenticated/operations/_constants/ops-action.ts";
import { moderationLabel } from "#/routes/_authenticated/operations/_utils/opportunity-labels.ts";
import { useOpportunityModerate } from "#/routes/_authenticated/operations/review/_hooks/use-review.ts";
import { availableModerations } from "#/routes/_authenticated/operations/review/_utils/review-filters.ts";

export type TReviewRowActions = {
	actions: readonly TOpsAction[];
	confirm: TConfirmedAction<TOpportunityModeration>;
};

const moderationIcon = (action: TOpportunityModeration): LucideIcon =>
	match(action)
		.with(OPPORTUNITY_MODERATION.HIDE, () => EyeOff)
		.with(OPPORTUNITY_MODERATION.UNHIDE, () => Eye)
		.with(OPPORTUNITY_MODERATION.MARK_CLOSED, () => XCircle)
		.with(OPPORTUNITY_MODERATION.MARK_ACTIVE, () => CheckCircle2)
		.with(OPPORTUNITY_MODERATION.UNLINK_DUPLICATE, () => Link2Off)
		.exhaustive();

const moderationActionId = (action: TOpportunityModeration): TOpsActionId =>
	match(action)
		.with(OPPORTUNITY_MODERATION.HIDE, () => OPS_ACTION.HIDE)
		.with(OPPORTUNITY_MODERATION.UNHIDE, () => OPS_ACTION.UNHIDE)
		.with(OPPORTUNITY_MODERATION.MARK_CLOSED, () => OPS_ACTION.MARK_CLOSED)
		.with(OPPORTUNITY_MODERATION.MARK_ACTIVE, () => OPS_ACTION.MARK_ACTIVE)
		.with(
			OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
			() => OPS_ACTION.UNLINK_DUPLICATE,
		)
		.exhaustive();

export const useReviewRowActions = (
	item: TOpportunityAdmin,
): TReviewRowActions => {
	const navigate = useNavigate();
	const moderate = useOpportunityModerate();
	const confirm = useConfirmedAction<TOpportunityModeration>((action) =>
		moderate.mutate({ id: item.id, action }),
	);

	return {
		confirm,
		actions: [
			{
				id: OPS_ACTION.VIEW_PUBLIC,
				label: OPERATIONS_UI_MESSAGE.VIEW_PUBLIC,
				icon: ExternalLink,
				permissions: [],
				onSelect: (): void =>
					void navigate({
						to: "/opportunities/$opportunityId",
						params: { opportunityId: item.id },
					}),
			},
			...A.map(
				availableModerations(item),
				(action): TOpsAction => ({
					id: moderationActionId(action),
					label: moderationLabel(action),
					icon: moderationIcon(action),
					permissions: [PERMISSION.OPPORTUNITY_MODERATE],
					disabled: moderate.isPending,
					destructive: action === OPPORTUNITY_MODERATION.HIDE,
					onSelect: (): void => confirm.request(action),
				}),
			),
		],
	};
};
