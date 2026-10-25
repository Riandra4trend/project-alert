import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	OPPORTUNITY_MODERATION,
	OPPORTUNITY_STATUS,
	type TOpportunityAdmin,
	type TOpportunityAdminListInput,
	type TOpportunityModeration,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";
import type { TEnumOption } from "#/routes/_authenticated/operations/_utils/enum-filter.ts";

export const VISIBILITY = {
	VISIBLE: "visible",
	HIDDEN: "hidden",
} as const;

export const DUPLICATES_ONLY = "only";

export type TReviewFilterValues = Pick<
	TOpportunityAdminListInput,
	"type" | "sourceId" | "status" | "quality" | "hidden" | "duplicatesOnly"
>;

export const EMPTY_REVIEW_FILTERS: TReviewFilterValues = {
	type: undefined,
	sourceId: undefined,
	status: undefined,
	quality: undefined,
	hidden: undefined,
	duplicatesOnly: undefined,
};

export const VISIBILITY_OPTIONS: readonly TEnumOption[] = [
	{ value: VISIBILITY.VISIBLE, label: M.VISIBLE },
	{ value: VISIBILITY.HIDDEN, label: M.HIDDEN },
];

export const DUPLICATE_OPTIONS: readonly TEnumOption[] = [
	{ value: DUPLICATES_ONLY, label: M.DUPLICATES_ONLY },
];

export const visibilityValue = (
	hidden: boolean | undefined,
): string | undefined =>
	match(hidden)
		.with(true, () => VISIBILITY.HIDDEN)
		.with(false, () => VISIBILITY.VISIBLE)
		.otherwise(() => undefined);

export const hiddenOf = (value: string | undefined): boolean | undefined =>
	match(value)
		.with(VISIBILITY.HIDDEN, () => true)
		.with(VISIBILITY.VISIBLE, () => false)
		.otherwise(() => undefined);

export const duplicatesValue = (
	only: boolean | undefined,
): string | undefined => (only === true ? DUPLICATES_ONLY : undefined);

export const duplicatesOf = (value: string | undefined): boolean | undefined =>
	value === DUPLICATES_ONLY ? true : undefined;

export const countReviewFilters = (values: TReviewFilterValues): number =>
	A.length(
		A.filter(
			[
				values.type,
				values.sourceId,
				values.status,
				values.quality,
				values.hidden,
				values.duplicatesOnly,
			],
			(value) => value !== undefined,
		),
	);

export const availableModerations = (
	item: TOpportunityAdmin,
): readonly TOpportunityModeration[] =>
	A.filter(
		[
			item.hidden ? OPPORTUNITY_MODERATION.UNHIDE : OPPORTUNITY_MODERATION.HIDE,
			item.status === OPPORTUNITY_STATUS.CLOSED
				? undefined
				: OPPORTUNITY_MODERATION.MARK_CLOSED,
			item.status === OPPORTUNITY_STATUS.ACTIVE
				? undefined
				: OPPORTUNITY_MODERATION.MARK_ACTIVE,
			item.duplicateOfId === null
				? undefined
				: OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
		],
		(action): action is TOpportunityModeration => action !== undefined,
	);
