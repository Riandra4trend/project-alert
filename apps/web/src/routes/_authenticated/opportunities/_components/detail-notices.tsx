import { formatDate } from "@app/format";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { DATA_QUALITY, type TOpportunityDetail } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Info, TriangleAlert } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { DetailSection } from "#/routes/_authenticated/opportunities/_components/fact-list.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

type TDetailProps = {
	detail: TOpportunityDetail;
};

export const QualityNotice: FC<TDetailProps> = (props): ReactElement | null =>
	match(props.detail.quality)
		.with(DATA_QUALITY.COMPLETE, (): null => null)
		.otherwise((quality) => (
			<aside className="flex gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
				<TriangleAlert
					aria-hidden
					className="mt-0.5 size-5 shrink-0 text-amber-600"
				/>
				<div className="flex flex-col gap-2 text-sm">
					<p>
						{quality === DATA_QUALITY.SUSPECT
							? DETAIL.QUALITY_SUSPECT
							: DETAIL.QUALITY_PARTIAL}
					</p>
					{!A.isEmpty(props.detail.qualityIssues) && (
						<div>
							<p className="font-medium">{DETAIL.QUALITY_ISSUES}</p>
							<ul className="list-disc pl-5 text-muted-foreground">
								{A.map(props.detail.qualityIssues, (issue) => (
									<li key={issue}>{DETAIL.QUALITY_ISSUE_LABEL[issue]}</li>
								))}
							</ul>
						</div>
					)}
				</div>
			</aside>
		));

export const DetailProvenance: FC<TDetailProps> = (
	props,
): ReactElement | null =>
	A.isEmpty(props.detail.provenance) ? null : (
		<DetailSection title={DETAIL.ALSO_LISTED}>
			<ul className="flex flex-col gap-2 text-sm">
				{A.map(props.detail.provenance, (entry) => (
					<li
						key={`${entry.sourceId}${entry.opportunityId}`}
						className="flex flex-wrap items-baseline justify-between gap-2"
					>
						<a
							href={entry.url}
							target="_blank"
							rel="noopener noreferrer nofollow"
							className="font-medium hover:underline"
						>
							{entry.sourceName}
							<span className="sr-only">{DETAIL.OPENS_NEW_TAB}</span>
						</a>
						<span className="text-xs text-muted-foreground">
							{DETAIL.FIRST_SEEN} {formatDate(entry.firstSeenAt)}
						</span>
					</li>
				))}
			</ul>
		</DetailSection>
	);

export const DetailDisclaimer: FC<TDetailProps> = (props): ReactElement => (
	<aside className="flex gap-3 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
		<Info aria-hidden className="mt-0.5 size-4 shrink-0" />
		<div className="flex flex-col gap-1">
			<p>{DETAIL.DISCLAIMER}</p>
			{props.detail.attribution !== null && (
				<p>
					{DETAIL.ATTRIBUTION}: {props.detail.attribution}
				</p>
			)}
		</div>
	</aside>
);
