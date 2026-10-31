import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A, D } from "@mobily/ts-belt";

const WINDOWS_1252_BYTE: Readonly<Record<string, number>> = {
	"\u20ac": 0x80,
	"\u201a": 0x82,
	"\u0192": 0x83,
	"\u201e": 0x84,
	"\u2026": 0x85,
	"\u2020": 0x86,
	"\u2021": 0x87,
	"\u02c6": 0x88,
	"\u2030": 0x89,
	"\u0160": 0x8a,
	"\u2039": 0x8b,
	"\u0152": 0x8c,
	"\u017d": 0x8e,
	"\u2018": 0x91,
	"\u2019": 0x92,
	"\u201c": 0x93,
	"\u201d": 0x94,
	"\u2022": 0x95,
	"\u2013": 0x96,
	"\u2014": 0x97,
	"\u02dc": 0x98,
	"\u2122": 0x99,
	"\u0161": 0x9a,
	"\u203a": 0x9b,
	"\u0153": 0x9c,
	"\u017e": 0x9e,
	"\u0178": 0x9f,
};

const SUSPECT_RUN = new RegExp(
	`[\\u00c2-\\u00f4][\\u0080-\\u00bf${A.join(D.keys(WINDOWS_1252_BYTE), "")}]+`,
	"g",
);

const LATIN_1_MAX = 0xff;
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

const toByte = (char: string): number | null => {
	const code = char.charCodeAt(0);
	return code <= LATIN_1_MAX ? code : (WINDOWS_1252_BYTE[char] ?? null);
};

const decodeBytes = (bytes: readonly number[], fallback: string): string => {
	try {
		return UTF8_DECODER.decode(Uint8Array.from(bytes));
	} catch {
		return fallback;
	}
};

const repairRun = (run: string): string => {
	const chars = Array.from(run);
	const bytes = presentOnly(A.map(chars, toByte));
	return A.length(bytes) === A.length(chars) ? decodeBytes(bytes, run) : run;
};

export const fixMojibake = (value: string): string =>
	value.replace(SUSPECT_RUN, repairRun);
