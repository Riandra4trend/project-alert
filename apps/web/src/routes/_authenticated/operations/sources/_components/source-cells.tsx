import type { TSource } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { OpsActionsMenu } from "#/routes/_authenticated/operations/_components/ops-actions-menu.tsx";
import { useSourceRowActions } from "#/routes/_authenticated/operations/sources/_hooks/use-source-row-actions.ts";

type TSourceCellProps = {
	source: TSource;
};

export const SourceNameCell: FC<TSourceCellProps> = (props): ReactElement => (
	<Link
		to="/operations/sources/$sourceId"
		params={{ sourceId: props.source.id }}
		className="font-medium hover:underline"
	>
		{props.source.name}
	</Link>
);

export const SourceActionsCell: FC<TSourceCellProps> = (
	props,
): ReactElement => {
	const actions = useSourceRowActions(props.source);
	return <OpsActionsMenu actions={actions} />;
};
