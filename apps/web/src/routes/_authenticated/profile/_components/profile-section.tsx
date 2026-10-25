import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import type { FC, ReactElement, ReactNode } from "react";

type TProfileSectionProps = {
	id: string;
	title: string;
	description: string;
	children: ReactNode;
};

export const ProfileSection: FC<TProfileSectionProps> = (
	props,
): ReactElement => (
	<section aria-labelledby={`${props.id}-title`}>
		<Card>
			<CardHeader>
				<CardTitle>
					<h2 id={`${props.id}-title`}>{props.title}</h2>
				</CardTitle>
				<CardDescription>{props.description}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-6">
				{props.children}
			</CardContent>
		</Card>
	</section>
);
