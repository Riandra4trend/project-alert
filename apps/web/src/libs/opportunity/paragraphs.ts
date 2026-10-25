import { A, S } from "@mobily/ts-belt";

const LINE_ENDING = /\r\n?/g;
const NEWLINE = "\n";
const PARAGRAPH_BREAK = /\n\s*\n/;
const INNER_WHITESPACE = /[ \t]+/g;
const SINGLE_SPACE = " ";

export const toParagraphs = (text: string): readonly string[] =>
	A.filter(
		A.map(
			S.splitByRe(S.replaceByRe(text, LINE_ENDING, NEWLINE), PARAGRAPH_BREAK),
			(part) =>
				S.trim(S.replaceByRe(part ?? "", INNER_WHITESPACE, SINGLE_SPACE)),
		),
		(paragraph) => paragraph !== "",
	);
