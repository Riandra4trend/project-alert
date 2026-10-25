import type { TSourceRun } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import { TruncatedText } from "#/routes/_authenticated/operations/_components/truncated-text.tsx";
import {
	runErrorKindLabel,
	runStatusLabel,
} from "#/routes/_authenticated/operations/_utils/run-labels.ts";
import { runStatusTone } from "#/routes/_authenticated/operations/_utils/tone.ts";

type TRunCellProps = {
	run: TSourceRun;
};

export const RunSourceCell: FC<TRunCellProps> = (props): ReactElement => (
	<Link
		to="/operations/sources/$sourceId"
		params={{ sourceId: props.run.sourceId }}
		className="font-medium whitespace-nowrap hover:underline"
	>
		{props.run.sourceName}
	</Link>
);

export const RunStatusCell: FC<TRunCellProps> = (props): ReactElement => (
	<ToneBadge
		tone={runStatusTone(props.run.status)}
		label={runStatusLabel(props.run.status)}
	/>
);

export const RunErrorCell: FC<TRunCellProps> = (props): ReactElement => (
	<div className="flex flex-col gap-0.5">
		{props.run.errorKind !== null && (
			<span className="text-xs font-medium whitespace-nowrap">
				{runErrorKindLabel(props.run.errorKind)}
			</span>
		)}
		<TruncatedText text={props.run.errorMessage} />
	</div>
);
