import { Badge } from "@app/components/ui/badge";
import { Button } from "@app/components/ui/button";
import {
	DATA_QUALITY_LABEL,
	OPPORTUNITY_STATUS_LABEL,
	OPPORTUNITY_UI_MESSAGE,
} from "@app/messages";
import {
	DATA_QUALITY,
	OPPORTUNITY_STATUS,
	type TOpportunityDetail,
} from "@app/schemas";
import { ExternalLink, Send } from "lucide-react";
import type { FC, ReactElement } from "react";
import { organizationLabel } from "#/libs/opportunity/summary-labels.ts";
import {
	FreshnessBadge,
	TypeBadge,
} from "#/routes/_authenticated/opportunities/_components/opportunity-badges.tsx";
import { SaveButton } from "#/routes/_authenticated/opportunities/_components/save-button.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;
const EXTERNAL_TARGET = "_blank";
const EXTERNAL_REL = "noopener noreferrer nofollow";

type TDetailHeaderProps = {
	detail: TOpportunityDetail;
};

export const DetailHeader: FC<TDetailHeaderProps> = (props): ReactElement => {
	const detail = props.detail;

	return (
		<header className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center gap-2">
				<TypeBadge type={detail.type} />
				<FreshnessBadge freshness={detail.freshness} />
				{detail.status !== OPPORTUNITY_STATUS.ACTIVE && (
					<Badge variant="outline">
						{DETAIL.STATUS}: {OPPORTUNITY_STATUS_LABEL[detail.status]}
					</Badge>
				)}
				{detail.quality !== DATA_QUALITY.COMPLETE && (
					<Badge variant="outline" className="border-amber-500/50">
						{DATA_QUALITY_LABEL[detail.quality]}
					</Badge>
				)}
			</div>
			<div className="flex flex-col gap-1">
				<h1 className="text-2xl font-semibold tracking-tight break-words">
					{detail.title}
				</h1>
				<p className="text-sm text-muted-foreground">
					{organizationLabel(detail.organizationName)}{" "}
					{OPPORTUNITY_UI_MESSAGE.VIA} {detail.sourceName}
				</p>
			</div>
			<div className="flex flex-wrap gap-2">
				{detail.applyUrl !== null && (
					<Button asChild>
						<a
							href={detail.applyUrl}
							target={EXTERNAL_TARGET}
							rel={EXTERNAL_REL}
						>
							<Send />
							{DETAIL.APPLY_ON} {detail.sourceName}
							<span className="sr-only">{DETAIL.OPENS_NEW_TAB}</span>
						</a>
					</Button>
				)}
				<Button
					asChild
					variant={detail.applyUrl === null ? "default" : "outline"}
				>
					<a
						href={detail.canonicalUrl}
						target={EXTERNAL_TARGET}
						rel={EXTERNAL_REL}
					>
						<ExternalLink />
						{DETAIL.VIEW_ORIGINAL}
						<span className="sr-only">{DETAIL.OPENS_NEW_TAB}</span>
					</a>
				</Button>
				<SaveButton
					opportunityId={detail.id}
					saved={detail.saved}
					title={detail.title}
				/>
			</div>
		</header>
	);
};
