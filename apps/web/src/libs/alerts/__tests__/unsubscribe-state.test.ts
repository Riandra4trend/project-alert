import { describe, expect, it } from "vitest";
import {
	UNSUBSCRIBE_STATE,
	unsubscribeStateOf,
	unsubscribeTokenValid,
} from "#/libs/alerts/unsubscribe-state.ts";

const TOKEN = "a".repeat(43);

describe("unsubscribeTokenValid", () => {
	it("checks the token shape", (): void => {
		expect(unsubscribeTokenValid(TOKEN)).toBe(true);
		expect(unsubscribeTokenValid("short")).toBe(false);
		expect(unsubscribeTokenValid(undefined)).toBe(false);
	});
});

describe("unsubscribeStateOf", () => {
	const base = { token: TOKEN, isError: false, data: undefined };

	it("reports a missing token", (): void => {
		expect(unsubscribeStateOf({ ...base, token: undefined })).toBe(
			UNSUBSCRIBE_STATE.MISSING,
		);
		expect(unsubscribeStateOf({ ...base, token: "" })).toBe(
			UNSUBSCRIBE_STATE.MISSING,
		);
	});

	it("reports a malformed token or an error as invalid", (): void => {
		expect(unsubscribeStateOf({ ...base, token: "short" })).toBe(
			UNSUBSCRIBE_STATE.INVALID,
		);
		expect(unsubscribeStateOf({ ...base, isError: true })).toBe(
			UNSUBSCRIBE_STATE.INVALID,
		);
	});

	it("reads the result", (): void => {
		expect(unsubscribeStateOf({ ...base, data: { unsubscribed: true } })).toBe(
			UNSUBSCRIBE_STATE.SUCCESS,
		);
		expect(unsubscribeStateOf({ ...base, data: { unsubscribed: false } })).toBe(
			UNSUBSCRIBE_STATE.INVALID,
		);
	});

	it("is pending while waiting", (): void => {
		expect(unsubscribeStateOf(base)).toBe(UNSUBSCRIBE_STATE.PENDING);
	});
});
