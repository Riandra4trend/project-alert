import { Badge } from "@app/components/ui/badge";
import { Card, CardContent, CardHeader } from "@app/components/ui/card";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunitySummary } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import { Building2, CircleDollarSign, Clock, MapPin } from "lucide-react";
import type { FC, ReactElement } from "react";
import { compensationLabel } from "#/libs/opportunity/compensation.ts";
import { formatRelative } from "#/libs/opportunity/relative-date.ts";
import {
	listedDate,
	locationLabel,
	organizationLabel,
	topSkills,
} from "#/libs/opportunity/summary-labels.ts";
import {
	FreshnessBadge,
	TypeBadge,
} from "#/routes/_authenticated/opportunities/_components/opportunity-badges.tsx";
import { SaveButton } from "#/routes/_authenticated/opportunities/_components/save-button.tsx";

const CARD_SKILLS = 5;

type TOpportunityCardProps = {
	opportunity: TOpportunitySummary;
};

export const OpportunityCard: FC<TOpportunityCardProps> = (
	props,
): ReactElement => {
	const item = props.opportunity;
	const skills = topSkills(item.skills, CARD_SKILLS);
	const listed = listedDate(item);

	return (
		<Card className="gap-3 py-4">
			<CardHeader className="flex flex-col gap-2 px-4">
				<div className="flex w-full flex-wrap items-center gap-2">
					<TypeBadge type={item.type} />
					<FreshnessBadge freshness={item.freshness} />
					<span className="text-xs text-muted-foreground">
						{OPPORTUNITY_UI_MESSAGE.VIA} {item.sourceName}
					</span>
				</div>
				<div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
					<h2 className="text-base font-semibold leading-snug break-words">
						<Link
							to="/opportunities/$opportunityId"
							params={{ opportunityId: item.id }}
							className="hover:underline focus-visible:underline"
						>
							{item.title}
						</Link>
					</h2>
					<SaveButton
						opportunityId={item.id}
						saved={item.saved}
						title={item.title}
					/>
				</div>
			</CardHeader>
			<CardContent className="flex flex-col gap-3 px-4">
				<ul className="grid gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
					<li className="flex items-center gap-2">
						<Building2 aria-hidden className="size-4 shrink-0" />
						{organizationLabel(item.organizationName)}
					</li>
					<li className="flex items-center gap-2">
						<MapPin aria-hidden className="size-4 shrink-0" />
						{locationLabel(item)}
					</li>
					<li className="flex items-center gap-2">
						<CircleDollarSign aria-hidden className="size-4 shrink-0" />
						{compensationLabel(item.compensation)}
					</li>
					<li className="flex items-center gap-2">
						<Clock aria-hidden className="size-4 shrink-0" />
						{listed.label}{" "}
						<time dateTime={listed.date}>
							{formatRelative(listed.date, new Date())}
						</time>
					</li>
				</ul>
				{item.snippet !== "" && (
					<p className="line-clamp-2 text-sm">{item.snippet}</p>
				)}
				{!A.isEmpty(skills.labels) && (
					<ul
						aria-label={OPPORTUNITY_UI_MESSAGE.DETAIL.SKILLS}
						className="flex flex-wrap gap-1.5"
					>
						{A.map(skills.labels, (label) => (
							<li key={label}>
								<Badge variant="outline">{label}</Badge>
							</li>
						))}
						{skills.more > 0 && (
							<li className="text-xs text-muted-foreground">
								+{skills.more} {OPPORTUNITY_UI_MESSAGE.SKILLS_MORE}
							</li>
						)}
					</ul>
				)}
			</CardContent>
		</Card>
	);
};
