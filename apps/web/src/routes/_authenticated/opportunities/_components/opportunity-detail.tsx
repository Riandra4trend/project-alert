import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunityDetail } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { FC, ReactElement } from "react";
import {
	dateFacts,
	overviewFacts,
} from "#/libs/opportunity/detail-overview.ts";
import { DetailDescription } from "#/routes/_authenticated/opportunities/_components/detail-description.tsx";
import { DetailEligibility } from "#/routes/_authenticated/opportunities/_components/detail-eligibility.tsx";
import { DetailHeader } from "#/routes/_authenticated/opportunities/_components/detail-header.tsx";
import { DetailMatch } from "#/routes/_authenticated/opportunities/_components/detail-match.tsx";
import {
	DetailDisclaimer,
	DetailProvenance,
	QualityNotice,
} from "#/routes/_authenticated/opportunities/_components/detail-notices.tsx";
import { DetailTypeBlock } from "#/routes/_authenticated/opportunities/_components/detail-type-block.tsx";
import {
	DetailSection,
	FactList,
} from "#/routes/_authenticated/opportunities/_components/fact-list.tsx";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

type TOpportunityDetailViewProps = {
	detail: TOpportunityDetail;
};

export const OpportunityDetailView: FC<TOpportunityDetailViewProps> = (
	props,
): ReactElement => (
	<Stagger className="flex flex-col gap-5">
		<StaggerItem>
			<Button asChild variant="ghost" size="sm" className="-ml-2">
				<Link to="/opportunities">
					<ArrowLeft />
					{DETAIL.BACK}
				</Link>
			</Button>
		</StaggerItem>
		<StaggerItem>
			<DetailHeader detail={props.detail} />
		</StaggerItem>
		<StaggerItem>
			<QualityNotice detail={props.detail} />
		</StaggerItem>
		<StaggerItem className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
			<div className="flex min-w-0 flex-col gap-5">
				{props.detail.match !== null && (
					<DetailMatch match={props.detail.match} />
				)}
				<DetailSection title={DETAIL.OVERVIEW}>
					<FactList facts={overviewFacts(props.detail)} />
				</DetailSection>
				<DetailTypeBlock detail={props.detail} />
				<DetailDescription detail={props.detail} />
			</div>
			<div className="flex min-w-0 flex-col gap-5">
				<DetailEligibility eligibility={props.detail.eligibility} />
				<DetailSection title={DETAIL.DATES}>
					<FactList facts={dateFacts(props.detail)} />
				</DetailSection>
				<DetailProvenance detail={props.detail} />
				<DetailDisclaimer detail={props.detail} />
			</div>
		</StaggerItem>
	</Stagger>
);
