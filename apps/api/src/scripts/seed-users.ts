import type { TUserCreateInput } from "@app/schemas";
import { eq } from "drizzle-orm";
import { Effect } from "effect";
import { match, P } from "ts-pattern";
import {
	AuthService,
	type TAuthServiceId,
} from "#/auth/infrastructure/auth-service.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { user } from "#/platform/db/tables/auth.ts";

const CREDENTIAL_PROVIDER_ID = "credential";
const SEED_PROVISIONING_METHOD = "seed";

export const userEnsure = (
	seedUser: TUserCreateInput,
): Effect.Effect<string, never, TDbServiceId | TAuthServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const { auth } = yield* AuthService;

		const existing = yield* Effect.promise(() =>
			db.select().from(user).where(eq(user.email, seedUser.email)).limit(1),
		);

		return yield* match(existing[0])
			.with(P.nonNullable, (found) => Effect.succeed(found.id))
			.otherwise(() =>
				Effect.promise(async () => {
					const ctx = await auth.$context;
					const created = await ctx.internalAdapter.createUser(
						{
							name: seedUser.name,
							email: seedUser.email,
							emailVerified: true,
							role: seedUser.role,
						},
						{ method: SEED_PROVISIONING_METHOD },
					);
					await ctx.internalAdapter.linkAccount({
						providerId: CREDENTIAL_PROVIDER_ID,
						accountId: created.id,
						userId: created.id,
						password: await ctx.password.hash(seedUser.password),
					});
					return created.id;
				}),
			);
	});
