import { Badge } from "@app/components/ui/badge";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TEligibility } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { eligibilityView } from "#/libs/opportunity/detail-overview.ts";
import { DetailSection } from "#/routes/_authenticated/opportunities/_components/fact-list.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

type TBadgeRowProps = {
	label: string;
	items: readonly string[];
};

const BadgeRow: FC<TBadgeRowProps> = (props): ReactElement => (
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

type TDetailEligibilityProps = {
	eligibility: TEligibility;
};

export const DetailEligibility: FC<TDetailEligibilityProps> = (
	props,
): ReactElement => {
	const view = eligibilityView(props.eligibility);

	return (
		<DetailSection title={DETAIL.ELIGIBILITY}>
			{view.summary !== null && <p className="text-sm">{view.summary}</p>}
			{!A.isEmpty(view.countries) && (
				<BadgeRow label={DETAIL.ELIGIBILITY_COUNTRIES} items={view.countries} />
			)}
			{!A.isEmpty(view.regions) && (
				<BadgeRow label={DETAIL.ELIGIBILITY_REGIONS} items={view.regions} />
			)}
			{view.text !== null && (
				<blockquote className="border-l-2 pl-3 text-sm text-muted-foreground">
					<span className="block text-xs font-medium">
						{DETAIL.ELIGIBILITY_SOURCE_TEXT}
					</span>
					{view.text}
				</blockquote>
			)}
		</DetailSection>
	);
};
