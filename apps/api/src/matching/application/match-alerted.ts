import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import type { TMatchProfile } from "#/matching/domain/match-subject.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const NO_GRANTS: ReadonlyMap<string, TEntitlementGrant> = new Map();

export const matchAlertedProfiles = Effect.fn("matchAlertedProfiles")(
	function* (
		profiles: readonly TMatchProfile[],
	): Effect.fn.Return<
		readonly TMatchProfile[],
		EDatabase,
		TEntitlementServiceId
	> {
		const entitlements = yield* EntitlementService;
		const userIds = A.uniq(
			A.map(profiles, (profile): string => profile.userId),
		);
		const grants = A.isEmpty(userIds)
			? NO_GRANTS
			: yield* entitlements.forUsers(userIds);
		return A.filter(
			profiles,
			(profile): boolean =>
				grants.get(profile.userId)?.entitlements.alerts === true,
		);
	},
);
