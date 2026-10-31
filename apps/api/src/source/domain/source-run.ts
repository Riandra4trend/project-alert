import type {
	TRunErrorKind,
	TRunStatus,
	TRunTrigger,
	TSourceRunListInput,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { sourceRun } from "#/platform/db/tables/source.ts";
import type { EDatabase } from "#/shared/errors.ts";
import type { TRowPage } from "#/shared/pagination.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TSourceRunRow = typeof sourceRun.$inferSelect;

export type TSourceRunView = TSourceRunRow & {
	sourceName: string;
};

export type TSourceRunCreate = {
	sourceId: string;
	trigger: TRunTrigger;
	triggeredBy: string | null;
};

export type TSourceRunFinish = {
	status: TRunStatus;
	finishedAt: Date;
	pagesFetched: number;
	requestsMade: number;
	itemsSeen: number;
	itemsCreated: number;
	itemsUpdated: number;
	itemsUnchanged: number;
	itemsInvalid: number;
	errorKind: TRunErrorKind | null;
	errorMessage: string | null;
};

export type TSourceRunReap = {
	startedBefore: Date;
	now: Date;
	message: string;
};

export type TSourceRunRepo = {
	create: (input: TSourceRunCreate) => Effect.Effect<TSourceRunRow, EDatabase>;
	findById: (id: string) => Effect.Effect<TSourceRunRow | null, EDatabase>;
	start: (
		id: string,
		startedAt: Date,
	) => Effect.Effect<TSourceRunRow | null, EDatabase>;
	finish: (
		id: string,
		input: TSourceRunFinish,
	) => Effect.Effect<TSourceRunRow | null, EDatabase>;
	list: (
		input: TSourceRunListInput,
	) => Effect.Effect<TRowPage<TSourceRunView>, EDatabase>;
	reapStale: (input: TSourceRunReap) => Effect.Effect<number, EDatabase>;
};

export type TSourceRunRepoId = TServiceId<typeof REPO_TAG.SOURCE_RUN>;

export const SourceRunRepo = Context.Service<TSourceRunRepoId, TSourceRunRepo>(
	REPO_TAG.SOURCE_RUN,
);
