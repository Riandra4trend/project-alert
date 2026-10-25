import { profileGet } from "#/profile/application/profile-get.ts";
import { profileUpdate } from "#/profile/application/profile-update.ts";
import { implementer, sessionGuarded } from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";

const profileRouter = implementer.profile.router({
	get: sessionGuarded.profile.get.handler(({ context }) =>
		effectRun(context.runtime, profileGet(context.session.user.id)),
	),

	update: sessionGuarded.profile.update.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			profileUpdate(input, context.session.user.id),
		),
	),
});

export type TProfileRouter = typeof profileRouter;

export const profileRouterBuild = (): TProfileRouter => profileRouter;
