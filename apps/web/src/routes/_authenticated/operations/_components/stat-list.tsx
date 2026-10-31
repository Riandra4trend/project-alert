import { cn } from "@app/components/lib/utils";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import type { TStat } from "#/routes/_authenticated/operations/_utils/overview-stats.ts";
import {
	TONE,
	type TTone,
} from "#/routes/_authenticated/operations/_utils/tone.ts";

type TStatListProps = {
	stats: readonly TStat[];
	className?: string;
};

const valueClass = (tone: TTone | undefined): string =>
	match(tone)
		.with(TONE.NEGATIVE, () => "text-destructive")
		.with(TONE.WARNING, () => "text-amber-600 dark:text-amber-400")
		.with(TONE.POSITIVE, () => "text-emerald-600 dark:text-emerald-400")
		.with(P.union(TONE.INFO, TONE.NEUTRAL, undefined), () => "")
		.exhaustive();

export const StatList: FC<TStatListProps> = (props): ReactElement => (
	<dl className={cn("grid grid-cols-2 gap-x-6 gap-y-3", props.className)}>
		{A.map(props.stats, (stat) => (
			<div key={stat.label} className="flex flex-col gap-0.5">
				<dt className="text-xs text-muted-foreground">{stat.label}</dt>
				<dd
					className={cn(
						"text-xl font-semibold tabular-nums",
						valueClass(stat.tone),
					)}
				>
					{stat.value}
				</dd>
			</div>
		))}
	</dl>
);
