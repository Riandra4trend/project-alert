import { ALERT_FREQUENCY } from "@app/schemas";
import { Effect, Exit, Layer } from "effect";
import { describe, expect, it } from "vitest";
import {
	grantOf,
	preferenceOf,
	succeeding,
	USER_ID,
} from "#/notification/application/notification-fixtures.test-support.ts";
import {
	entitlementLayer,
	preferenceRepoLayer,
} from "#/notification/application/notification-fakes.test-support.ts";
import { notificationPreferencesUpdate } from "#/notification/application/notification-preferences.ts";
import { notificationUnsubscribe } from "#/notification/application/notification-unsubscribe.ts";
import { unsubscribeTokenCreate } from "#/notification/application/preference-support.ts";

const TOKEN = "a".repeat(43);

describe("notificationUnsubscribe", () => {
	it("disables email alerts for a known token", async (): Promise<void> => {
		const disableByToken = succeeding(true);
		const result = await Effect.runPromise(
			notificationUnsubscribe({ token: TOKEN }).pipe(
				Effect.provide(preferenceRepoLayer({ disableByToken })),
			),
		);

		expect(result).toEqual({ unsubscribed: true });
		expect(disableByToken).toHaveBeenCalledWith(TOKEN);
	});

	it("answers false for an unknown token", async (): Promise<void> => {
		const result = await Effect.runPromise(
			notificationUnsubscribe({ token: TOKEN }).pipe(
				Effect.provide(
					preferenceRepoLayer({ disableByToken: succeeding(false) }),
				),
			),
		);

		expect(result).toEqual({ unsubscribed: false });
	});

	it("answers false without a lookup for a malformed token", async (): Promise<void> => {
		const disableByToken = succeeding(true);
		const result = await Effect.runPromise(
			notificationUnsubscribe({ token: "short" }).pipe(
				Effect.provide(preferenceRepoLayer({ disableByToken })),
			),
		);

		expect(result).toEqual({ unsubscribed: false });
		expect(disableByToken).not.toHaveBeenCalled();
	});

	it("creates url-safe 32-byte tokens", (): void => {
		const token = unsubscribeTokenCreate();

		expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(unsubscribeTokenCreate()).not.toBe(token);
	});
});

describe("notificationPreferencesUpdate", () => {
	const input = {
		emailEnabled: true,
		frequency: ALERT_FREQUENCY.DAILY,
		digestHour: 8,
		digestWeekday: 1,
		timezone: "Europe/Berlin",
		pausedUntil: null,
		dailyCap: 10,
	};

	it("rejects an invalid time zone", async (): Promise<void> => {
		const exit = await Effect.runPromiseExit(
			notificationPreferencesUpdate(USER_ID, {
				...input,
				timezone: "Mars/Base",
			}).pipe(
				Effect.provide(
					Layer.merge(preferenceRepoLayer({}), entitlementLayer([grantOf()])),
				),
			),
		);

		expect(Exit.isFailure(exit)).toBe(true);
	});

	it("rejects instant alerts without the entitlement", async (): Promise<void> => {
		const exit = await Effect.runPromiseExit(
			notificationPreferencesUpdate(USER_ID, {
				...input,
				frequency: ALERT_FREQUENCY.INSTANT,
			}).pipe(
				Effect.provide(
					Layer.merge(
						preferenceRepoLayer({}),
						entitlementLayer([grantOf({ instantAlerts: false })]),
					),
				),
			),
		);

		expect(Exit.isFailure(exit)).toBe(true);
	});

	it("saves valid preferences", async (): Promise<void> => {
		const upsert = succeeding(preferenceOf({ timezone: input.timezone }));
		const result = await Effect.runPromise(
			notificationPreferencesUpdate(USER_ID, input).pipe(
				Effect.provide(
					Layer.merge(
						preferenceRepoLayer({ upsert }),
						entitlementLayer([grantOf()]),
					),
				),
			),
		);

		expect(result.timezone).toBe(input.timezone);
		expect(upsert).toHaveBeenCalledWith(USER_ID, input, expect.any(String));
	});
});
