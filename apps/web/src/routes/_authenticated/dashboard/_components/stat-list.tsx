import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";

export type TStatItem = {
	label: string;
	value: string;
};

type TStatListProps = {
	items: readonly TStatItem[];
};

export const StatList: FC<TStatListProps> = (props): ReactElement => (
	<dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
		{A.map(props.items, (item) => (
			<div key={item.label} className="contents">
				<dt className="text-muted-foreground">{item.label}</dt>
				<dd className="text-right font-medium tabular-nums">{item.value}</dd>
			</div>
		))}
	</dl>
);
