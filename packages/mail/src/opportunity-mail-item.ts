import { A } from "@mobily/ts-belt";
import { mailEscape, mailLinkBuild, mailTextBuild } from "./mail-body.ts";
import { MAIL_MESSAGE } from "./mail-messages.ts";

export const MAIL_HEADER = {
	LIST_UNSUBSCRIBE: "List-Unsubscribe",
	LIST_UNSUBSCRIBE_POST: "List-Unsubscribe-Post",
} as const;

export const LIST_UNSUBSCRIBE_ONE_CLICK = "List-Unsubscribe=One-Click";

export type TOpportunityMailItem = {
	title: string;
	organizationName: string | null;
	typeLabel: string;
	sourceName: string;
	sourceAttribution: string | null;
	originalUrl: string;
	compensation: string | null;
	location: string | null;
	remote: string | null;
	score: number | null;
	reasons: readonly string[];
	detailUrl: string;
};

export type TOpportunityMailLinks = {
	manageUrl: string;
	unsubscribeUrl: string;
	oneClickUrl: string;
};

export type TOpportunityMailFrame = {
	to: string;
	name: string;
	brand: string;
	links: TOpportunityMailLinks;
};

const LINE_BREAK = "\n";
const NO_SEPARATOR = "";
const SPACE = " ";
const LIST_SEPARATOR = ", ";
const HEADER_LINE_BREAKS = /[\r\n]+/g;

export const mailHeaderSafe = (value: string): string =>
	value.replace(HEADER_LINE_BREAKS, SPACE).trim();

const orNotSpecified = (value: string | null): string =>
	value ?? MAIL_MESSAGE.OPPORTUNITY_NOT_SPECIFIED;

const sourceOf = (item: TOpportunityMailItem): string =>
	item.sourceAttribution === null
		? item.sourceName
		: `${item.sourceName} (${item.sourceAttribution})`;

const fieldPairs = (
	item: TOpportunityMailItem,
): readonly (readonly [string, string])[] => [
	[
		MAIL_MESSAGE.OPPORTUNITY_FIELD_ORGANIZATION,
		orNotSpecified(item.organizationName),
	],
	[MAIL_MESSAGE.OPPORTUNITY_FIELD_TYPE, item.typeLabel],
	[
		MAIL_MESSAGE.OPPORTUNITY_FIELD_COMPENSATION,
		orNotSpecified(item.compensation),
	],
	[MAIL_MESSAGE.OPPORTUNITY_FIELD_LOCATION, orNotSpecified(item.location)],
	[MAIL_MESSAGE.OPPORTUNITY_FIELD_REMOTE, orNotSpecified(item.remote)],
	[MAIL_MESSAGE.OPPORTUNITY_FIELD_SOURCE, sourceOf(item)],
	...(item.score === null
		? []
		: [
				[
					MAIL_MESSAGE.OPPORTUNITY_FIELD_SCORE,
					`${item.score} ${MAIL_MESSAGE.OPPORTUNITY_SCORE_SUFFIX}`,
				] as const,
			]),
];

export const opportunityItemText = (item: TOpportunityMailItem): string =>
	A.join(
		[
			item.title,
			...A.map(
				fieldPairs(item),
				([label, value]): string => `${label} ${value}`,
			),
			...(A.isEmpty(item.reasons)
				? []
				: [
						`${MAIL_MESSAGE.OPPORTUNITY_FIELD_REASONS} ${A.join(item.reasons, LIST_SEPARATOR)}`,
					]),
			`${MAIL_MESSAGE.OPPORTUNITY_VIEW_ACTION}: ${item.detailUrl}`,
			`${MAIL_MESSAGE.OPPORTUNITY_ORIGINAL_ACTION}: ${item.originalUrl}`,
		],
		LINE_BREAK,
	);

const reasonsHtml = (reasons: readonly string[]): string =>
	A.isEmpty(reasons)
		? NO_SEPARATOR
		: `<p>${mailEscape(MAIL_MESSAGE.OPPORTUNITY_FIELD_REASONS)}</p><ul>${A.join(
				A.map(reasons, (reason): string => `<li>${mailEscape(reason)}</li>`),
				NO_SEPARATOR,
			)}</ul>`;

export const opportunityItemHtml = (item: TOpportunityMailItem): string =>
	A.join(
		[
			`<h2>${mailLinkBuild(item.title, item.detailUrl)}</h2>`,
			...A.map(
				fieldPairs(item),
				([label, value]): string =>
					`<p>${mailEscape(label)} ${mailEscape(value)}</p>`,
			),
			reasonsHtml(item.reasons),
			`<p>${mailLinkBuild(MAIL_MESSAGE.OPPORTUNITY_VIEW_ACTION, item.detailUrl)} | ${mailLinkBuild(MAIL_MESSAGE.OPPORTUNITY_ORIGINAL_ACTION, item.originalUrl)}</p>`,
		],
		NO_SEPARATOR,
	);

export const opportunityMailHeaders = (
	links: TOpportunityMailLinks,
): Readonly<Record<string, string>> => ({
	[MAIL_HEADER.LIST_UNSUBSCRIBE]: `<${mailHeaderSafe(links.oneClickUrl)}>`,
	[MAIL_HEADER.LIST_UNSUBSCRIBE_POST]: LIST_UNSUBSCRIBE_ONE_CLICK,
});

const greetingOf = (name: string): string =>
	`${MAIL_MESSAGE.GREETING} ${name},`;

const signatureOf = (brand: string): string =>
	`${MAIL_MESSAGE.SIGNATURE_PREFIX} ${brand}`;

export const opportunityFrameText = (
	frame: TOpportunityMailFrame,
	intro: string,
	sections: readonly string[],
): string =>
	mailTextBuild([
		greetingOf(frame.name),
		intro,
		...sections,
		`${MAIL_MESSAGE.OPPORTUNITY_MANAGE_ACTION}: ${frame.links.manageUrl}`,
		`${MAIL_MESSAGE.OPPORTUNITY_UNSUBSCRIBE_ACTION}: ${frame.links.unsubscribeUrl}`,
		MAIL_MESSAGE.OPPORTUNITY_FOOTER,
		signatureOf(frame.brand),
	]);

export const opportunityFrameHtml = (
	frame: TOpportunityMailFrame,
	intro: string,
	sections: readonly string[],
): string =>
	A.join(
		[
			`<p>${greetingOf(mailEscape(frame.name))}</p>`,
			`<p>${mailEscape(intro)}</p>`,
			...A.map(sections, (section): string => `<div>${section}</div><hr>`),
			`<p>${mailLinkBuild(MAIL_MESSAGE.OPPORTUNITY_MANAGE_ACTION, frame.links.manageUrl)} | ${mailLinkBuild(MAIL_MESSAGE.OPPORTUNITY_UNSUBSCRIBE_ACTION, frame.links.unsubscribeUrl)}</p>`,
			`<p>${mailEscape(MAIL_MESSAGE.OPPORTUNITY_FOOTER)}</p>`,
			`<p>${signatureOf(mailEscape(frame.brand))}</p>`,
		],
		NO_SEPARATOR,
	);
