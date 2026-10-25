import { ORPCError } from "@orpc/server";
import { implementer } from "#/platform/orpc/implementer.ts";

const NOT_IMPLEMENTED = "NOT_IMPLEMENTED";

const notImplemented = (): never => {
	throw new ORPCError(NOT_IMPLEMENTED);
};

const profileRouter = implementer.profile.router({
	get: implementer.profile.get.handler(notImplemented),
	update: implementer.profile.update.handler(notImplemented),
});

export type TProfileRouter = typeof profileRouter;

export const profileRouterBuild = (): TProfileRouter => profileRouter;
