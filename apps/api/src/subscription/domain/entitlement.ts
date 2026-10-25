import type {
	TEntitlements,
	TSubscriptionStatus,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TEntitlementGrant = {
	userId: string | null;
	planCode: string;
	planName: string;
	status: TSubscriptionStatus | null;
	entitlements: TEntitlements;
};

export type TEntitlementService = {
	forUser: (
		userId: string | null,
	) => Effect.Effect<TEntitlementGrant, EDatabase>;
	forUsers: (
		userIds: readonly string[],
	) => Effect.Effect<ReadonlyMap<string, TEntitlementGrant>, EDatabase>;
};

export type TEntitlementServiceId = TServiceId<typeof REPO_TAG.ENTITLEMENT>;

export const EntitlementService = Context.Service<
	TEntitlementServiceId,
	TEntitlementService
>(REPO_TAG.ENTITLEMENT);
