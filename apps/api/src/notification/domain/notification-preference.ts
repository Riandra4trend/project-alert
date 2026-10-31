import type {
	TAlertFrequency,
	TNotificationPreferenceUpdateInput,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TNotificationPreferenceRow = {
	userId: string;
	emailEnabled: boolean;
	frequency: TAlertFrequency;
	digestHour: number;
	digestWeekday: number;
	timezone: string;
	pausedUntil: Date | null;
	dailyCap: number;
	unsubscribeToken: string;
	lastDigestAt: Date | null;
	createdAt: Date;
	updatedAt: Date;
};

export type TNotificationPreferenceRepo = {
	findByUser: (
		userId: string,
	) => Effect.Effect<TNotificationPreferenceRow | null, EDatabase>;
	findByUsers: (
		userIds: readonly string[],
	) => Effect.Effect<
		ReadonlyMap<string, TNotificationPreferenceRow>,
		EDatabase
	>;
	ensure: (
		userId: string,
		unsubscribeToken: string,
	) => Effect.Effect<TNotificationPreferenceRow, EDatabase>;
	upsert: (
		userId: string,
		input: TNotificationPreferenceUpdateInput,
		unsubscribeToken: string,
	) => Effect.Effect<TNotificationPreferenceRow, EDatabase>;
	disableByToken: (token: string) => Effect.Effect<boolean, EDatabase>;
	digestMark: (userId: string, at: Date) => Effect.Effect<void, EDatabase>;
};

export type TNotificationPreferenceRepoId = TServiceId<
	typeof REPO_TAG.NOTIFICATION_PREFERENCE
>;

export const NotificationPreferenceRepo = Context.Service<
	TNotificationPreferenceRepoId,
	TNotificationPreferenceRepo
>(REPO_TAG.NOTIFICATION_PREFERENCE);
