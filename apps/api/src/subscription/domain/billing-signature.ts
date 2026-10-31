import { createHmac, timingSafeEqual } from "node:crypto";
import { A } from "@mobily/ts-belt";

export const BILLING_SIGNATURE = {
	HEADER: "x-billing-signature",
	TIMESTAMP_KEY: "t",
	SIGNATURE_KEY: "v1",
	TOLERANCE_SECONDS: 300,
} as const;

const HMAC_ALGORITHM = "sha256";
const DIGEST_ENCODING = "hex";
const PART_SEPARATOR = ",";
const PAIR_SEPARATOR = "=";
const PAYLOAD_SEPARATOR = ".";
const MS_PER_SECOND = 1_000;
const DECIMAL = 10;
const NO_VALUE = "";

export const unixSecondsOf = (nowMs: number): number =>
	Math.floor(nowMs / MS_PER_SECOND);

export const billingSignatureOf = (
	secret: string,
	timestampSeconds: number,
	body: string,
): string =>
	createHmac(HMAC_ALGORITHM, secret)
		.update(`${timestampSeconds}${PAYLOAD_SEPARATOR}${body}`)
		.digest(DIGEST_ENCODING);

export const billingSignatureHeaderOf = (
	secret: string,
	timestampSeconds: number,
	body: string,
): string =>
	`${BILLING_SIGNATURE.TIMESTAMP_KEY}${PAIR_SEPARATOR}${timestampSeconds}${PART_SEPARATOR}${BILLING_SIGNATURE.SIGNATURE_KEY}${PAIR_SEPARATOR}${billingSignatureOf(secret, timestampSeconds, body)}`;

const headerParts = (header: string): ReadonlyMap<string, string> =>
	new Map(
		A.map(header.split(PART_SEPARATOR), (part): readonly [string, string] => {
			const at = part.indexOf(PAIR_SEPARATOR);
			return [part.slice(0, at).trim(), part.slice(at + 1).trim()];
		}),
	);

const constantTimeEqual = (expected: string, received: string): boolean => {
	const expectedBytes = Buffer.from(expected, DIGEST_ENCODING);
	const receivedBytes = Buffer.from(received, DIGEST_ENCODING);
	return (
		received.length === expected.length &&
		expectedBytes.length === receivedBytes.length &&
		timingSafeEqual(expectedBytes, receivedBytes)
	);
};

export const billingSignatureVerify = (
	header: string | null,
	body: string,
	secret: string,
	nowMs: number,
): boolean => {
	const parts = headerParts(header ?? NO_VALUE);
	const timestamp = Number.parseInt(
		parts.get(BILLING_SIGNATURE.TIMESTAMP_KEY) ?? NO_VALUE,
		DECIMAL,
	);
	const received = parts.get(BILLING_SIGNATURE.SIGNATURE_KEY) ?? NO_VALUE;
	const fresh =
		Number.isFinite(timestamp) &&
		Math.abs(unixSecondsOf(nowMs) - timestamp) <=
			BILLING_SIGNATURE.TOLERANCE_SECONDS;

	return (
		fresh &&
		constantTimeEqual(billingSignatureOf(secret, timestamp, body), received)
	);
};
