import type { FC, ReactElement, ReactNode } from "react";

type TPageHeaderProps = {
	title: string;
	description: string;
	action?: ReactNode;
};

export const PageHeader: FC<TPageHeaderProps> = (props): ReactElement => (
	<div className="flex flex-wrap items-start justify-between gap-4">
		<div className="flex flex-col gap-1">
			<h1 className="text-xl font-semibold">{props.title}</h1>
			<p className="text-sm text-muted-foreground">{props.description}</p>
		</div>
		{props.action}
	</div>
);
