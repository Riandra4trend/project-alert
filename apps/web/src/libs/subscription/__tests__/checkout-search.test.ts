import { describe, expect, it } from "vitest";
import {
	checkoutSearchSchema,
	checkoutSessionOf,
} from "#/libs/subscription/checkout-search.ts";

const SESSION_ID = "0b6f1c8e-2a4d-4f7b-9c1e-3d5a7b9c1e2f";

describe("checkoutSearchSchema", () => {
	it("keeps a valid session id", (): void => {
		const search = checkoutSearchSchema.parse({ session: SESSION_ID });
		expect(checkoutSessionOf(search)).toBe(SESSION_ID);
	});

	it("drops an invalid session id", (): void => {
		const search = checkoutSearchSchema.parse({ session: "not-a-uuid" });
		expect(checkoutSessionOf(search)).toBeNull();
	});

	it("handles a missing session", (): void => {
		expect(checkoutSessionOf(checkoutSearchSchema.parse({}))).toBeNull();
	});
});
