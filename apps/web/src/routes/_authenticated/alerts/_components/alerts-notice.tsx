import { Button } from "@app/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { Link, type LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import type { FC, ReactElement } from "react";

type TAlertsNoticeProps = {
	icon: LucideIcon;
	title: string;
	description: string;
	actionLabel: string;
	actionTo: LinkProps["to"];
};

export const AlertsNotice: FC<TAlertsNoticeProps> = (props): ReactElement => (
	<Card>
		<CardHeader>
			<div className="flex items-center gap-2">
				<props.icon aria-hidden className="size-5 text-primary" />
				<CardTitle>{props.title}</CardTitle>
			</div>
			<CardDescription>{props.description}</CardDescription>
		</CardHeader>
		<CardContent>
			<Button asChild>
				<Link to={props.actionTo}>{props.actionLabel}</Link>
			</Button>
		</CardContent>
	</Card>
);
