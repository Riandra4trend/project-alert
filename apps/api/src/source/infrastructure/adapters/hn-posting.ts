import { A } from "@mobily/ts-belt";
import { inlineText } from "#/source/domain/normalization/html-to-text.ts";
import { parsePlaces } from "#/source/domain/normalization/location.ts";

export type THnPosting = {
	segments: readonly string[];
	company: string | null;
	title: string;
	locationText: string | null;
	eligibilityText: string | null;
	salaryText: string | null;
};

const PARAGRAPH = /<p>|<br\s*\/?>|\n/i;
const PIPE = /\s*\|\s*/;
const DASH = /\s+[\u2013\u2014]\s+|\s+-\s+/;
const URL_ONLY =
	/^(https?:\/\/|www\.)\S+$|^[\w.-]+\.(com|io|ai|dev|co|org|net|app|tech)(\/\S*)?$/i;
const ROLE_WORDS =
	/\b(engineer\w*|developer\w*|designer\w*|manager\w*|scientist\w*|analyst\w*|architect\w*|lead|director|head of|devops|sre|researcher\w*|consultant\w*|specialist\w*|marketing|sales|recruiter\w*|writer\w*|administrator\w*|technician\w*|intern\w*|cto|vp|programmer\w*|qa|hacker\w*|full[- ]?stack|front[- ]?end|back[- ]?end)\b/i;
const SALARY = /[$\u20ac\u00a3]\s?\d|\d+\s?k\b|\b(usd|eur|gbp|cad)\b\s?\d/i;
const REMOTE_WORDS = /\b(remote|onsite|on-site|hybrid|worldwide|anywhere)\b/i;
const REMOTE_NOTE = /\s*\([^)]*\b(remote|onsite|on-site|hybrid)\b[^)]*\)/i;
const CITY_STATE = /,\s*[A-Z]{2}\b/;
const SEGMENT_SEPARATOR = " | ";
const EMPTY = "";

const hasPlace = (segment: string): boolean => {
	const places = parsePlaces(segment);
	return A.isNotEmpty(places.countries) || A.isNotEmpty(places.regions);
};

const joined = (segments: readonly string[]): string | null =>
	A.isEmpty(segments) ? null : A.join(segments, SEGMENT_SEPARATOR);

export const firstLineOf = (html: string): string =>
	inlineText(html.split(PARAGRAPH)[0] ?? EMPTY);

const titleOf = (segments: readonly string[]): string | null =>
	A.find(
		segments,
		(segment): boolean =>
			ROLE_WORDS.test(segment) && !REMOTE_WORDS.test(segment),
	) ??
	A.find(segments, (segment): boolean => ROLE_WORDS.test(segment)) ??
	null;

export const parsePosting = (
	firstLine: string,
	withCompany: boolean,
): THnPosting => {
	const separator = PIPE.test(firstLine) ? PIPE : DASH;
	const segments = A.reject(
		A.map(firstLine.split(separator), (segment): string => segment.trim()),
		(segment): boolean => segment.length === 0 || URL_ONLY.test(segment),
	);
	const companySegment = withCompany ? (segments[0] ?? null) : null;
	const candidates = withCompany ? A.drop(segments, 1) : segments;
	const title = titleOf(candidates) ?? segments[0] ?? firstLine;
	const others = A.reject(segments, (segment): boolean => segment === title);
	return {
		segments,
		company: companySegment?.replace(REMOTE_NOTE, EMPTY).trim() || null,
		title,
		locationText: joined(
			A.filter(
				others,
				(segment): boolean => hasPlace(segment) || CITY_STATE.test(segment),
			),
		),
		eligibilityText: joined(
			A.filter(
				others,
				(segment): boolean => REMOTE_WORDS.test(segment) || hasPlace(segment),
			),
		),
		salaryText:
			A.find(others, (segment): boolean => SALARY.test(segment)) ?? null,
	};
};
