import { describe, expect, it } from "vitest";
import {
	BILLING_SIGNATURE,
	billingSignatureHeaderOf,
	billingSignatureVerify,
	unixSecondsOf,
} from "#/subscription/domain/billing-signature.ts";

const SECRET = "test-webhook-secret-with-enough-length-0001";
const BODY = JSON.stringify({ id: "evt_1", type: "checkout.completed" });
const NOW_MS = Date.UTC(2026, 9, 25, 12, 0, 0);
const MS_PER_SECOND = 1_000;

describe("billingSignatureVerify", () => {
	it("accepts a fresh signature over the exact body", (): void => {
		const header = billingSignatureHeaderOf(
			SECRET,
			unixSecondsOf(NOW_MS),
			BODY,
		);

		expect(header).toMatch(/^t=\d+,v1=[0-9a-f]{64}$/);
		expect(billingSignatureVerify(header, BODY, SECRET, NOW_MS)).toBe(true);
	});

	it("rejects a tampered body", (): void => {
		const header = billingSignatureHeaderOf(
			SECRET,
			unixSecondsOf(NOW_MS),
			BODY,
		);

		expect(billingSignatureVerify(header, `${BODY} `, SECRET, NOW_MS)).toBe(
			false,
		);
	});

	it("rejects a signature made with another secret", (): void => {
		const header = billingSignatureHeaderOf(
			`${SECRET}x`,
			unixSecondsOf(NOW_MS),
			BODY,
		);

		expect(billingSignatureVerify(header, BODY, SECRET, NOW_MS)).toBe(false);
	});

	it("rejects a timestamp outside the tolerance in either direction", (): void => {
		const toleranceMs =
			(BILLING_SIGNATURE.TOLERANCE_SECONDS + 1) * MS_PER_SECOND;
		const stale = billingSignatureHeaderOf(
			SECRET,
			unixSecondsOf(NOW_MS - toleranceMs),
			BODY,
		);
		const future = billingSignatureHeaderOf(
			SECRET,
			unixSecondsOf(NOW_MS + toleranceMs),
			BODY,
		);
		const edge = billingSignatureHeaderOf(
			SECRET,
			unixSecondsOf(
				NOW_MS - BILLING_SIGNATURE.TOLERANCE_SECONDS * MS_PER_SECOND,
			),
			BODY,
		);

		expect(billingSignatureVerify(stale, BODY, SECRET, NOW_MS)).toBe(false);
		expect(billingSignatureVerify(future, BODY, SECRET, NOW_MS)).toBe(false);
		expect(billingSignatureVerify(edge, BODY, SECRET, NOW_MS)).toBe(true);
	});

	it("rejects a missing, malformed or truncated header", (): void => {
		const header = billingSignatureHeaderOf(
			SECRET,
			unixSecondsOf(NOW_MS),
			BODY,
		);

		expect(billingSignatureVerify(null, BODY, SECRET, NOW_MS)).toBe(false);
		expect(billingSignatureVerify("garbage", BODY, SECRET, NOW_MS)).toBe(false);
		expect(
			billingSignatureVerify(header.slice(0, -2), BODY, SECRET, NOW_MS),
		).toBe(false);
		expect(
			billingSignatureVerify(
				`t=abc,v1=${header.split("v1=")[1]}`,
				BODY,
				SECRET,
				NOW_MS,
			),
		).toBe(false);
	});
});
