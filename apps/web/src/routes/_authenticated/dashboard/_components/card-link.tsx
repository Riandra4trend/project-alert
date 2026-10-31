import { Button } from "@app/components/ui/button";
import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { FC, ReactElement } from "react";

type TCardLinkProps = {
	to: LinkProps["to"];
	label: string;
};

export const CardLink: FC<TCardLinkProps> = (props): ReactElement => (
	<Button asChild variant="ghost" size="sm" className="gap-1">
		<Link to={props.to}>
			{props.label}
			<ArrowRight aria-hidden className="size-3" />
		</Link>
	</Button>
);
