import { ALERTS_UI_MESSAGE } from "@app/messages";
import {
	MATCH_SCORE_MAX,
	type TMatchFeedback,
	type TMatchReason,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";

export const SCORE_TONE = {
	HIGH: "high",
	MEDIUM: "medium",
	LOW: "low",
} as const;
export type TScoreTone = (typeof SCORE_TONE)[keyof typeof SCORE_TONE];

const SCORE_HIGH_MIN = 75;
const SCORE_MEDIUM_MIN = 50;
const VALUE_SEPARATOR = ", ";
const LABEL_SEPARATOR = ": ";
const PERCENT = 100;
export const SCORE_SEGMENTS = 10;

export const scorePercent = (score: number): number =>
	Math.min(
		PERCENT,
		Math.max(0, Math.round((score / MATCH_SCORE_MAX) * PERCENT)),
	);

export const scoreSegmentsFilled = (score: number): readonly boolean[] => {
	const filled = Math.round((scorePercent(score) / PERCENT) * SCORE_SEGMENTS);
	return A.makeWithIndex(SCORE_SEGMENTS, (index): boolean => index < filled);
};

export const scoreTone = (score: number): TScoreTone =>
	match(score)
		.when(
			(value) => value >= SCORE_HIGH_MIN,
			(): TScoreTone => SCORE_TONE.HIGH,
		)
		.when(
			(value) => value >= SCORE_MEDIUM_MIN,
			(): TScoreTone => SCORE_TONE.MEDIUM,
		)
		.otherwise((): TScoreTone => SCORE_TONE.LOW);

export const scoreLabel = (score: number): string =>
	`${String(score)} ${ALERTS_UI_MESSAGE.MATCHES.SCORE_OF} ${String(MATCH_SCORE_MAX)}`;

export const reasonKindLabel = (reason: TMatchReason): string =>
	ALERTS_UI_MESSAGE.MATCHES.REASON_KIND[reason.kind];

export const reasonValues = (reason: TMatchReason): string =>
	A.join(reason.values, VALUE_SEPARATOR);

export const reasonText = (reason: TMatchReason): string =>
	A.isEmpty(reason.values)
		? reasonKindLabel(reason)
		: `${reasonKindLabel(reason)}${LABEL_SEPARATOR}${reasonValues(reason)}`;

export const feedbackNext = (
	current: TMatchFeedback | null,
	clicked: TMatchFeedback,
): TMatchFeedback | null => (current === clicked ? null : clicked);
