import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunityDetail } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { jobFacts, projectFacts } from "#/libs/opportunity/detail-facts.ts";
import { toParagraphs } from "#/libs/opportunity/paragraphs.ts";
import {
	DetailSection,
	FactList,
} from "#/routes/_authenticated/opportunities/_components/fact-list.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

type TLongTextProps = {
	title: string;
	text: string | null;
};

const LongText: FC<TLongTextProps> = (props): ReactElement | null => {
	const paragraphs = toParagraphs(props.text ?? "");
	return A.isEmpty(paragraphs) ? null : (
		<div className="flex flex-col gap-1.5">
			<h3 className="text-xs font-medium text-muted-foreground">
				{props.title}
			</h3>
			{A.mapWithIndex(paragraphs, (index, paragraph) => (
				<p key={index} className="text-sm whitespace-pre-line">
					{paragraph}
				</p>
			))}
		</div>
	);
};
type TDetailTypeBlockProps = {
	detail: TOpportunityDetail;
};

export const DetailTypeBlock: FC<TDetailTypeBlockProps> = (
	props,
): ReactElement => (
	<>
		{props.detail.job !== null && (
			<DetailSection title={DETAIL.JOB_SECTION}>
				<FactList
					facts={jobFacts(props.detail.job, props.detail.compensation.currency)}
				/>
				<LongText
					title={DETAIL.QUALIFICATIONS}
					text={props.detail.job.qualifications}
				/>
			</DetailSection>
		)}
		{props.detail.project !== null && (
			<DetailSection title={DETAIL.PROJECT_SECTION}>
				<FactList
					facts={projectFacts(
						props.detail.project,
						props.detail.compensation.currency,
					)}
				/>
				<LongText
					title={DETAIL.DELIVERABLES}
					text={props.detail.project.deliverables}
				/>
			</DetailSection>
		)}
	</>
);
