import { ORPCError } from "@orpc/server";
import { implementer } from "#/platform/orpc/implementer.ts";

const NOT_IMPLEMENTED = "NOT_IMPLEMENTED";

const notImplemented = (): never => {
	throw new ORPCError(NOT_IMPLEMENTED);
};

const sourceRouter = implementer.source.router({
	publicList: implementer.source.publicList.handler(notImplemented),
	list: implementer.source.list.handler(notImplemented),
	get: implementer.source.get.handler(notImplemented),
	update: implementer.source.update.handler(notImplemented),
	run: implementer.source.run.handler(notImplemented),
	runs: implementer.source.runs.handler(notImplemented),
});

export type TSourceRouter = typeof sourceRouter;

export const sourceRouterBuild = (): TSourceRouter => sourceRouter;
