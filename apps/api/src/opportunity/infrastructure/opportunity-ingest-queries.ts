import { A } from "@mobily/ts-belt";
import { eq, inArray } from "drizzle-orm";
import {
	INGEST_ACTION,
	type TIngestCreate,
	type TIngestStep,
	type TIngestTouch,
	type TIngestUpdate,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";
import {
	jobInsertOf,
	opportunityChangesOf,
	opportunityInsertOf,
	projectInsertOf,
	type TJobInsert,
	type TOpportunityInsert,
	type TProjectInsert,
} from "#/opportunity/infrastructure/opportunity-ingest-rows.ts";
import type { TDb } from "#/platform/db/client.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

const nothing = (): Promise<void> => Promise.resolve();

const whenAny = <TValue>(
	values: readonly TValue[],
	run: (found: readonly TValue[]) => Promise<unknown>,
): Promise<unknown> => (A.isEmpty(values) ? nothing() : run(values));

const jobRowsOf = (
	steps: readonly (TIngestCreate | TIngestUpdate)[],
): readonly TJobInsert[] =>
	A.filterMap(steps, (step): TJobInsert | undefined =>
		step.item.draft.job === null
			? undefined
			: jobInsertOf(step.id, step.item.draft.job),
	);

const projectRowsOf = (
	steps: readonly (TIngestCreate | TIngestUpdate)[],
): readonly TProjectInsert[] =>
	A.filterMap(steps, (step): TProjectInsert | undefined =>
		step.item.draft.project === null
			? undefined
			: projectInsertOf(step.id, step.item.draft.project),
	);

const createsApply = async (
	db: TDb,
	creates: readonly TIngestCreate[],
	seenAt: Date,
): Promise<void> => {
	await whenAny(
		creates,
		(found): Promise<unknown> =>
			db
				.insert(opportunity)
				.values([
					...A.map(
						found,
						(step): TOpportunityInsert => opportunityInsertOf(step, seenAt),
					),
				]),
	);
	await whenAny(
		jobRowsOf(creates),
		(rows): Promise<unknown> => db.insert(opportunityJob).values([...rows]),
	);
	await whenAny(
		projectRowsOf(creates),
		(rows): Promise<unknown> => db.insert(opportunityProject).values([...rows]),
	);
};

const updateApply = async (
	db: TDb,
	step: TIngestUpdate,
	seenAt: Date,
): Promise<void> => {
	await db
		.update(opportunity)
		.set(opportunityChangesOf(step, seenAt))
		.where(eq(opportunity.id, step.id));
	await whenAny(
		jobRowsOf([step]),
		([row]): Promise<unknown> =>
			db
				.insert(opportunityJob)
				.values({ ...row })
				.onConflictDoUpdate({ target: opportunityJob.opportunityId, set: row }),
	);
	await whenAny(
		projectRowsOf([step]),
		([row]): Promise<unknown> =>
			db
				.insert(opportunityProject)
				.values({ ...row })
				.onConflictDoUpdate({
					target: opportunityProject.opportunityId,
					set: row,
				}),
	);
};

export const planApply = async (
	db: TDb,
	steps: readonly TIngestStep[],
	seenAt: Date,
): Promise<void> => {
	const creates = A.filter(
		steps,
		(step): boolean => step.action === INGEST_ACTION.CREATE,
	) as readonly TIngestCreate[];
	const touches = A.filter(
		steps,
		(step): boolean => step.action === INGEST_ACTION.TOUCH,
	) as readonly TIngestTouch[];
	const updates = A.filter(
		steps,
		(step): boolean => step.action === INGEST_ACTION.UPDATE,
	) as readonly TIngestUpdate[];

	await createsApply(db, creates, seenAt);
	await whenAny(
		touches,
		(found): Promise<unknown> =>
			db
				.update(opportunity)
				.set({ lastSeenAt: seenAt, lastVerifiedAt: seenAt })
				.where(
					inArray(opportunity.id, [...A.map(found, (step): string => step.id)]),
				),
	);
	await Promise.all(
		A.map(updates, (step): Promise<void> => updateApply(db, step, seenAt)),
	);
};
