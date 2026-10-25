import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import type { TSource } from "@app/schemas";
import { useNavigate } from "@tanstack/react-router";
import { Eye, Play } from "lucide-react";
import {
	OPS_ACTION,
	type TOpsAction,
} from "#/routes/_authenticated/operations/_constants/ops-action.ts";
import { useSourceRun } from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";

export const useSourceRowActions = (source: TSource): readonly TOpsAction[] => {
	const navigate = useNavigate();
	const run = useSourceRun();

	return [
		{
			id: OPS_ACTION.RUN,
			label: OPERATIONS_UI_MESSAGE.RUN_NOW,
			icon: Play,
			permissions: [PERMISSION.SOURCE_RUN],
			disabled: run.isPending,
			onSelect: (): void => run.mutate({ id: source.id }),
		},
		{
			id: OPS_ACTION.DETAILS,
			label: OPERATIONS_UI_MESSAGE.DETAILS,
			icon: Eye,
			permissions: [PERMISSION.SOURCE_READ],
			onSelect: (): void =>
				void navigate({
					to: "/operations/sources/$sourceId",
					params: { sourceId: source.id },
				}),
		},
	];
};
