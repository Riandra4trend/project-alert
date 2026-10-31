import { cn } from "@app/components/lib/utils";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement, ReactNode } from "react";
import type { TFact } from "#/libs/opportunity/detail-facts.ts";

type TFactListProps = {
	facts: readonly TFact[];
};

export const FactList: FC<TFactListProps> = (props): ReactElement => (
	<dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
		{A.map(props.facts, (fact) => (
			<div key={fact.label} className="flex flex-col gap-0.5">
				<dt className="text-xs font-medium text-muted-foreground">
					{fact.label}
				</dt>
				<dd
					className={cn(
						"text-sm break-words",
						!fact.known && "text-muted-foreground italic",
					)}
				>
					{fact.value}
				</dd>
			</div>
		))}
	</dl>
);

type TDetailSectionProps = {
	title: string;
	children: ReactNode;
};

export const DetailSection: FC<TDetailSectionProps> = (props): ReactElement => (
	<section className="flex flex-col gap-3 rounded-lg border p-4">
		<h2 className="text-base font-semibold">{props.title}</h2>
		{props.children}
	</section>
);
