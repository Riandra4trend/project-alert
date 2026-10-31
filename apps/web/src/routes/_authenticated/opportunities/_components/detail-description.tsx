import { Badge } from "@app/components/ui/badge";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunityDetail } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { toParagraphs } from "#/libs/opportunity/paragraphs.ts";
import { skillLabel } from "#/libs/opportunity/summary-labels.ts";
import { DetailSection } from "#/routes/_authenticated/opportunities/_components/fact-list.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

type TTagListProps = {
	label: string;
	items: readonly string[];
};

const TagList: FC<TTagListProps> = (props): ReactElement => (
	<div className="flex flex-col gap-1.5">
		<h3 className="text-xs font-medium text-muted-foreground">{props.label}</h3>
		<ul className="flex flex-wrap gap-1.5">
			{A.map(props.items, (item) => (
				<li key={item}>
					<Badge variant="outline">{item}</Badge>
				</li>
			))}
		</ul>
	</div>
);

type TDetailDescriptionProps = {
	detail: TOpportunityDetail;
};

export const DetailDescription: FC<TDetailDescriptionProps> = (
	props,
): ReactElement => {
	const paragraphs = toParagraphs(props.detail.description);

	return (
		<DetailSection title={DETAIL.DESCRIPTION}>
			{!A.isEmpty(props.detail.skills) && (
				<TagList
					label={DETAIL.SKILLS}
					items={A.map(props.detail.skills, skillLabel)}
				/>
			)}
			{A.isEmpty(paragraphs) ? (
				<p className="text-sm text-muted-foreground italic">
					{DETAIL.DESCRIPTION_EMPTY}
				</p>
			) : (
				<div className="flex flex-col gap-3">
					{A.mapWithIndex(paragraphs, (index, paragraph) => (
						<p
							key={index}
							className="text-sm leading-relaxed break-words whitespace-pre-line"
						>
							{paragraph}
						</p>
					))}
				</div>
			)}
			{props.detail.descriptionTruncated && (
				<p className="text-sm text-muted-foreground">
					{DETAIL.DESCRIPTION_TRUNCATED}
				</p>
			)}
			{!A.isEmpty(props.detail.tags) && (
				<TagList label={DETAIL.TAGS} items={props.detail.tags} />
			)}
		</DetailSection>
	);
};
