import { ORPCError } from "@orpc/server";
import { implementer } from "#/platform/orpc/implementer.ts";

const NOT_IMPLEMENTED = "NOT_IMPLEMENTED";

const notImplemented = (): never => {
	throw new ORPCError(NOT_IMPLEMENTED);
};

const matchRouter = implementer.match.router({
	list: implementer.match.list.handler(notImplemented),
	summary: implementer.match.summary.handler(notImplemented),
	feedback: implementer.match.feedback.handler(notImplemented),
});

export type TMatchRouter = typeof matchRouter;

export const matchRouterBuild = (): TMatchRouter => matchRouter;
