import {
	notificationUnsubscribeInputSchema,
	type TNotificationUnsubscribeOutput,
} from "@app/schemas";
import { match, P } from "ts-pattern";

export const UNSUBSCRIBE_STATE = {
	MISSING: "missing",
	PENDING: "pending",
	SUCCESS: "success",
	INVALID: "invalid",
} as const;
export type TUnsubscribeState =
	(typeof UNSUBSCRIBE_STATE)[keyof typeof UNSUBSCRIBE_STATE];

export type TUnsubscribeResult = {
	token: string | undefined;
	isError: boolean;
	data: TNotificationUnsubscribeOutput | undefined;
};

export const unsubscribeTokenValid = (token: string | undefined): boolean =>
	notificationUnsubscribeInputSchema.safeParse({ token }).success;

export const unsubscribeStateOf = (
	result: TUnsubscribeResult,
): TUnsubscribeState =>
	match(result)
		.with(
			{ token: P.union(P.nullish, "") },
			(): TUnsubscribeState => UNSUBSCRIBE_STATE.MISSING,
		)
		.when(
			(value) => !unsubscribeTokenValid(value.token) || value.isError,
			(): TUnsubscribeState => UNSUBSCRIBE_STATE.INVALID,
		)
		.with(
			{ data: { unsubscribed: true } },
			(): TUnsubscribeState => UNSUBSCRIBE_STATE.SUCCESS,
		)
		.with(
			{ data: { unsubscribed: false } },
			(): TUnsubscribeState => UNSUBSCRIBE_STATE.INVALID,
		)
		.otherwise((): TUnsubscribeState => UNSUBSCRIBE_STATE.PENDING);
