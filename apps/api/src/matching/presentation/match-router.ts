import { matchFeedback } from "#/matching/application/match-feedback.ts";
import { matchList } from "#/matching/application/match-list.ts";
import { matchSummary } from "#/matching/application/match-summary.ts";
import { implementer, sessionGuarded } from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";

const matchRouter = implementer.match.router({
	list: sessionGuarded.match.list.handler(({ input, context }) =>
		effectRun(context.runtime, matchList(input, context.session.user.id)),
	),

	summary: sessionGuarded.match.summary.handler(({ context }) =>
		effectRun(context.runtime, matchSummary(context.session.user.id)),
	),

	feedback: sessionGuarded.match.feedback.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			matchFeedback(input, context.session.user.id),
		),
	),
});

export type TMatchRouter = typeof matchRouter;

export const matchRouterBuild = (): TMatchRouter => matchRouter;
