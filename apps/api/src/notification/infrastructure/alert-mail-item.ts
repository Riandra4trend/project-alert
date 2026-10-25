import { A } from "@mobily/ts-belt";
import {
	API_BASE_PATH,
	ROUTE_PATH,
	WEB_QUERY,
	WEB_ROUTE,
	webPathOf,
} from "@app/contract";
import type { TOpportunityMailItem, TOpportunityMailLinks } from "@app/mail";
import {
	COMPENSATION_PERIOD_LABEL,
	NOTIFICATION_MESSAGE,
	OPPORTUNITY_TYPE_LABEL,
	REMOTE_TYPE_LABEL,
} from "@app/messages";
import { REMOTE_TYPE, type TMatchReason } from "@app/schemas";
import { match, P } from "ts-pattern";
import type {
	TAlertOpportunity,
	TAlertView,
} from "#/notification/domain/notification-view.ts";

const TOP_REASONS = 3;
const SPACE = " ";
const RANGE = " - ";
const PATH_SEPARATOR = "/";
const REASON_SEPARATOR = ": ";
const VALUE_SEPARATOR = ", ";
const NUMBER_LOCALE = "en-US";
const NUMBER_FORMAT = { maximumFractionDigits: 0 } as const;

const amountOf = (value: number): string =>
	value.toLocaleString(NUMBER_LOCALE, NUMBER_FORMAT);

const joinPresent = (parts: readonly (string | null)[]): string =>
	A.join(
		A.filter(parts, (part): part is string => part !== null && part.length > 0),
		SPACE,
	);

export const compensationOf = (opportunity: TAlertOpportunity): string | null =>
	match(opportunity)
		.with(
			{ compensationText: P.string.minLength(1) },
			(found) => found.compensationText,
		)
		.with({ compensationMin: P.number, compensationMax: P.number }, (found) =>
			joinPresent([
				found.compensationCurrency,
				`${amountOf(found.compensationMin)}${RANGE}${amountOf(found.compensationMax)}`,
				COMPENSATION_PERIOD_LABEL[found.compensationPeriod],
			]),
		)
		.with({ compensationMin: P.number }, (found) =>
			joinPresent([
				found.compensationCurrency,
				amountOf(found.compensationMin),
				COMPENSATION_PERIOD_LABEL[found.compensationPeriod],
			]),
		)
		.with({ compensationMax: P.number }, (found) =>
			joinPresent([
				found.compensationCurrency,
				amountOf(found.compensationMax),
				COMPENSATION_PERIOD_LABEL[found.compensationPeriod],
			]),
		)
		.otherwise(() => null);

export const reasonLinesOf = (
	reasons: readonly TMatchReason[],
): readonly string[] =>
	A.map(
		A.take(
			A.sort(reasons, (left, right): number => right.points - left.points),
			TOP_REASONS,
		),
		(reason): string =>
			A.isEmpty(reason.values)
				? NOTIFICATION_MESSAGE.REASON[reason.kind]
				: `${NOTIFICATION_MESSAGE.REASON[reason.kind]}${REASON_SEPARATOR}${A.join(reason.values, VALUE_SEPARATOR)}`,
	);

export const alertMailItemOf = (
	view: TAlertView,
	origin: string,
): TOpportunityMailItem => ({
	title: view.opportunity.title,
	organizationName: view.opportunity.organizationName,
	typeLabel: OPPORTUNITY_TYPE_LABEL[view.opportunity.type],
	sourceName: view.opportunity.sourceName,
	sourceAttribution: view.opportunity.sourceAttribution,
	originalUrl: view.opportunity.canonicalUrl,
	compensation: compensationOf(view.opportunity),
	location: view.opportunity.locationText,
	remote:
		view.opportunity.remoteType === REMOTE_TYPE.UNKNOWN
			? null
			: REMOTE_TYPE_LABEL[view.opportunity.remoteType],
	score: view.score,
	reasons: reasonLinesOf(view.reasons),
	detailUrl: `${origin}${webPathOf(WEB_ROUTE.OPPORTUNITIES)}${PATH_SEPARATOR}${encodeURIComponent(view.opportunity.id)}`,
});

export const alertMailLinksOf = (
	unsubscribeToken: string,
	origin: string,
): TOpportunityMailLinks => {
	const token = encodeURIComponent(unsubscribeToken);
	return {
		manageUrl: `${origin}${webPathOf(WEB_ROUTE.ALERTS)}`,
		unsubscribeUrl: `${origin}${webPathOf(WEB_ROUTE.UNSUBSCRIBE)}?${WEB_QUERY.TOKEN}=${token}`,
		oneClickUrl: `${origin}${API_BASE_PATH}${ROUTE_PATH.NOTIFICATION_UNSUBSCRIBE}${PATH_SEPARATOR}${token}`,
	};
};
