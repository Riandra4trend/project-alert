import { Button } from "@app/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { FC, ReactElement, ReactNode } from "react";

type TOverviewTileProps = {
	title: string;
	icon: LucideIcon;
	to: LinkProps["to"];
	children: ReactNode;
};

export const OverviewTile: FC<TOverviewTileProps> = (props): ReactElement => (
	<Card>
		<CardHeader>
			<CardTitle className="flex items-center gap-2">
				<props.icon className="size-4 text-muted-foreground" />
				<Link to={props.to} className="hover:underline">
					{props.title}
				</Link>
			</CardTitle>
			<CardAction>
				<Button variant="ghost" size="sm" asChild>
					<Link to={props.to}>
						{M.OPEN}
						<ArrowRight />
					</Link>
				</Button>
			</CardAction>
		</CardHeader>
		<CardContent className="flex flex-col gap-4">{props.children}</CardContent>
	</Card>
);
