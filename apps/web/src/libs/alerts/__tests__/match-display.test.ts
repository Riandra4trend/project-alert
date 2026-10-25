import { ALERTS_UI_MESSAGE } from "@app/messages";
import { MATCH_FEEDBACK, MATCH_REASON_KIND } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { A } from "@mobily/ts-belt";
import {
	feedbackNext,
	reasonKindLabel,
	reasonText,
	reasonValues,
	SCORE_SEGMENTS,
	SCORE_TONE,
	scoreLabel,
	scorePercent,
	scoreSegmentsFilled,
	scoreTone,
} from "#/libs/alerts/match-display.ts";

describe("score helpers", () => {
	it("formats the score out of the maximum", (): void => {
		expect(scoreLabel(82)).toBe("82 / 100");
	});

	it("clamps the percent", (): void => {
		expect(scorePercent(82)).toBe(82);
		expect(scorePercent(-5)).toBe(0);
		expect(scorePercent(150)).toBe(100);
	});

	it("fills segments proportionally", (): void => {
		const segments = scoreSegmentsFilled(82);
		expect(A.length(segments)).toBe(SCORE_SEGMENTS);
		expect(A.length(A.filter(segments, Boolean))).toBe(8);
		expect(A.length(A.filter(scoreSegmentsFilled(0), Boolean))).toBe(0);
	});

	it("picks a tone by threshold", (): void => {
		expect(scoreTone(90)).toBe(SCORE_TONE.HIGH);
		expect(scoreTone(75)).toBe(SCORE_TONE.HIGH);
		expect(scoreTone(60)).toBe(SCORE_TONE.MEDIUM);
		expect(scoreTone(10)).toBe(SCORE_TONE.LOW);
	});
});

describe("reason helpers", () => {
	const reason = {
		kind: MATCH_REASON_KIND.SKILLS,
		values: ["Remote", "not-a-skill-key"],
		points: 30,
	};

	it("labels the kind from messages", (): void => {
		expect(reasonKindLabel(reason)).toBe(
			ALERTS_UI_MESSAGE.MATCHES.REASON_KIND.skills,
		);
	});

	it("joins the display values", (): void => {
		expect(reasonValues(reason)).toBe("Remote, not-a-skill-key");
	});

	it("builds the reason line", (): void => {
		expect(reasonText(reason)).toBe(
			`${ALERTS_UI_MESSAGE.MATCHES.REASON_KIND.skills}: Remote, not-a-skill-key`,
		);
		expect(reasonText({ ...reason, values: [] })).toBe(
			ALERTS_UI_MESSAGE.MATCHES.REASON_KIND.skills,
		);
	});
});

describe("feedbackNext", () => {
	it("toggles the active feedback off", (): void => {
		expect(feedbackNext(MATCH_FEEDBACK.RELEVANT, MATCH_FEEDBACK.RELEVANT)).toBe(
			null,
		);
	});

	it("switches to the clicked feedback", (): void => {
		expect(feedbackNext(null, MATCH_FEEDBACK.NOT_RELEVANT)).toBe(
			MATCH_FEEDBACK.NOT_RELEVANT,
		);
		expect(
			feedbackNext(MATCH_FEEDBACK.NOT_RELEVANT, MATCH_FEEDBACK.RELEVANT),
		).toBe(MATCH_FEEDBACK.RELEVANT);
	});
});
