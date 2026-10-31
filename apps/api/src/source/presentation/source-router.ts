import { PERMISSION } from "@app/permissions";
import { implementer, permissionGuarded } from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";
import { sourceGet } from "#/source/application/source-get.ts";
import {
	sourceList,
	sourcePublicList,
} from "#/source/application/source-list.ts";
import { sourceRunList } from "#/source/application/source-run-list.ts";
import { sourceRunRequest } from "#/source/application/source-run-request.ts";
import { sourceUpdate } from "#/source/application/source-update.ts";

const sourceRouter = implementer.source.router({
	publicList: implementer.source.publicList.handler(({ context }) =>
		effectRun(context.runtime, sourcePublicList()),
	),

	list: permissionGuarded(PERMISSION.SOURCE_READ).source.list.handler(
		({ context }) => effectRun(context.runtime, sourceList()),
	),

	get: permissionGuarded(PERMISSION.SOURCE_READ).source.get.handler(
		({ input, context }) => effectRun(context.runtime, sourceGet(input)),
	),

	update: permissionGuarded(PERMISSION.SOURCE_UPDATE).source.update.handler(
		({ input, context }) =>
			effectRunTransactional(
				context.runtime,
				sourceUpdate(input, context.session.user.id),
			),
	),

	run: permissionGuarded(PERMISSION.SOURCE_RUN).source.run.handler(
		({ input, context }) =>
			effectRun(
				context.runtime,
				sourceRunRequest(input.id, context.session.user.id),
			),
	),

	runs: permissionGuarded(PERMISSION.SOURCE_READ).source.runs.handler(
		({ input, context }) => effectRun(context.runtime, sourceRunList(input)),
	),
});

export type TSourceRouter = typeof sourceRouter;

export const sourceRouterBuild = (): TSourceRouter => sourceRouter;
