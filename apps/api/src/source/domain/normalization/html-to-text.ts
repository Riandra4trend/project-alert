import { A } from "@mobily/ts-belt";
import { decodeHTML } from "entities";

export const DESCRIPTION_TEXT_MAX = 20_000;

export type TNormalizedText = {
	text: string;
	truncated: boolean;
};

const COMMENT = /<!--[\s\S]*?-->/g;
const HIDDEN_BLOCK =
	/<(script|style|noscript|template|head|iframe|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const LIST_ITEM_OPEN = /<li\b[^>]*>/gi;
const LINE_BREAK = /<(br|hr)\b[^>]*>/gi;
const BLOCK_TAG =
	/<\/?(p|div|section|article|header|footer|main|aside|nav|ul|ol|li|h[1-6]|blockquote|pre|table|thead|tbody|tr|td|th|dl|dt|dd|figure|figcaption)\b[^>]*>/gi;
const ANY_TAG = /<\/?[a-zA-Z!?][^>]*>/g;
const NON_BREAKING_SPACE = /[\u00a0\u2007\u202f]/g;
const ZERO_WIDTH = /[\u200b-\u200d\ufeff]/g;
const HORIZONTAL_SPACE = /[ \t\f\v]+/g;
const LINE_BREAKS = /\r\n?/g;
const EXTRA_BLANK_LINES = /\n{3,}/g;
const ALL_LINE_BREAKS = /\n+/g;
const LINE_BREAK_CHAR = "\n";
const BULLET = "\n- ";
const SPACE = " ";
const EMPTY = "";

const tidyLines = (value: string): string => {
	const lines = value
		.replace(LINE_BREAKS, LINE_BREAK_CHAR)
		.replace(NON_BREAKING_SPACE, SPACE)
		.replace(ZERO_WIDTH, EMPTY)
		.split(LINE_BREAK_CHAR);
	return A.join(
		A.map(lines, (line): string =>
			line.replace(HORIZONTAL_SPACE, SPACE).trim(),
		),
		LINE_BREAK_CHAR,
	)
		.replace(EXTRA_BLANK_LINES, LINE_BREAK_CHAR + LINE_BREAK_CHAR)
		.trim();
};

export const normalizePlainText = (
	value: string,
	max: number = DESCRIPTION_TEXT_MAX,
): TNormalizedText => {
	const text = tidyLines(value);
	return text.length > max
		? { text: text.slice(0, max).trimEnd(), truncated: true }
		: { text, truncated: false };
};

export const htmlToText = (
	html: string,
	max: number = DESCRIPTION_TEXT_MAX,
): TNormalizedText => {
	const stripped = html
		.replace(COMMENT, EMPTY)
		.replace(HIDDEN_BLOCK, EMPTY)
		.replace(LIST_ITEM_OPEN, BULLET)
		.replace(LINE_BREAK, LINE_BREAK_CHAR)
		.replace(BLOCK_TAG, LINE_BREAK_CHAR)
		.replace(ANY_TAG, EMPTY);
	return normalizePlainText(decodeHTML(stripped), max);
};

export const inlineText = (value: string): string =>
	tidyLines(decodeHTML(value.replace(ANY_TAG, EMPTY)))
		.replace(ALL_LINE_BREAKS, SPACE)
		.replace(HORIZONTAL_SPACE, SPACE)
		.trim();
