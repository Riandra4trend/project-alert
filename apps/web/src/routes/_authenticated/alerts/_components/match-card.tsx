import { Badge } from "@app/components/ui/badge";
import { Card, CardContent } from "@app/components/ui/card";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import type { TMatch } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { reasonText } from "#/libs/alerts/match-display.ts";
import { compensationLabel } from "#/libs/opportunity/compensation.ts";
import { formatRelative } from "#/libs/opportunity/relative-date.ts";
import { organizationLabel } from "#/libs/opportunity/summary-labels.ts";
import { MatchFeedback } from "#/routes/_authenticated/alerts/_components/match-feedback.tsx";
import { MatchScore } from "#/routes/_authenticated/alerts/_components/match-score.tsx";
import type { TMatchFeedbackControl } from "#/routes/_authenticated/alerts/_hooks/use-alert-matches.ts";
import { TypeBadge } from "#/routes/_authenticated/opportunities/_components/opportunity-badges.tsx";

const MESSAGE = ALERTS_UI_MESSAGE.MATCHES;

type TMatchCardProps = {
	match: TMatch;
	now: Date;
	feedback: TMatchFeedbackControl;
};

export const MatchCard: FC<TMatchCardProps> = (props): ReactElement => (
	<Card className="py-4">
		<CardContent className="flex flex-col gap-4 px-4">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div className="flex min-w-0 flex-col gap-1.5">
					<div className="flex flex-wrap items-center gap-2">
						<TypeBadge type={props.match.opportunity.type} />
						<span className="text-xs text-muted-foreground">
							{MESSAGE.MATCHED}{" "}
							{formatRelative(props.match.createdAt, props.now)}
						</span>
					</div>
					<Link
						to="/opportunities/$opportunityId"
						params={{ opportunityId: props.match.opportunity.id }}
						className="font-medium break-words hover:underline"
					>
						{props.match.opportunity.title}
					</Link>
					<p className="text-sm text-muted-foreground">
						{organizationLabel(props.match.opportunity.organizationName)}
					</p>
					<p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
						<span>
							{MESSAGE.SOURCE} {props.match.opportunity.sourceName}
						</span>
						<span>
							{compensationLabel(props.match.opportunity.compensation)}
						</span>
					</p>
				</div>
				<MatchScore score={props.match.score} />
			</div>
			{!A.isEmpty(props.match.reasons) && (
				<div className="flex flex-col gap-1">
					<h3 className="text-xs font-medium text-muted-foreground">
						{MESSAGE.REASONS}
					</h3>
					<ul className="flex flex-col gap-0.5 text-sm">
						{A.map(props.match.reasons, (reason) => (
							<li key={reason.kind} className="break-words">
								{reasonText(reason)}
							</li>
						))}
					</ul>
				</div>
			)}
			{!A.isEmpty(props.match.missingSkills) && (
				<div className="flex flex-col gap-1">
					<h3 className="text-xs font-medium text-muted-foreground">
						{MESSAGE.MISSING_SKILLS}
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
			<MatchFeedback
				id={props.match.id}
				feedback={props.match.feedback}
				control={props.feedback}
			/>
		</CardContent>
	</Card>
);
