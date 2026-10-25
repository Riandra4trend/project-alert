import { Badge } from "@app/components/ui/badge";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { MATCH_SCORE_MAX, type TOpportunityMatchInfo } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { DetailSection } from "#/routes/_authenticated/opportunities/_components/fact-list.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;
const VALUE_SEPARATOR = ", ";
const LABEL_SEPARATOR = ": ";

type TDetailMatchProps = {
	match: TOpportunityMatchInfo;
};

export const DetailMatch: FC<TDetailMatchProps> = (props): ReactElement => (
	<DetailSection title={DETAIL.MATCH}>
		<div className="flex items-center gap-3">
			<span className="text-sm text-muted-foreground">
				{DETAIL.MATCH_SCORE}
			</span>
			<meter
				min={0}
				max={MATCH_SCORE_MAX}
				value={props.match.score}
				aria-label={DETAIL.MATCH_SCORE}
				className="h-2 flex-1"
			/>
			<span className="text-sm font-semibold tabular-nums">
				{props.match.score} / {MATCH_SCORE_MAX}
			</span>
		</div>
		<ul className="flex flex-col gap-1.5">
			{A.map(props.match.reasons, (reason) => (
				<li
					key={reason.kind}
					className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
				>
					<span>
						<span className="font-medium">
							{DETAIL.MATCH_REASON_LABEL[reason.kind]}
						</span>
						{!A.isEmpty(reason.values) && (
							<span className="text-muted-foreground">
								{LABEL_SEPARATOR}
								{A.join(reason.values, VALUE_SEPARATOR)}
							</span>
						)}
					</span>
					<span className="text-xs text-muted-foreground tabular-nums">
						+{reason.points} {DETAIL.MATCH_POINTS}
					</span>
				</li>
			))}
		</ul>
		{!A.isEmpty(props.match.missingSkills) && (
			<div className="flex flex-col gap-1.5">
				<h3 className="text-xs font-medium text-muted-foreground">
					{DETAIL.MATCH_MISSING}
				</h3>
				<ul className="flex flex-wrap gap-1.5">
					{A.map(props.match.missingSkills, (skill) => (
						<li key={skill}>
							<Badge variant="outline">{skill}</Badge>
						</li>
					))}
				</ul>
			</div>
		)}
	</DetailSection>
);
