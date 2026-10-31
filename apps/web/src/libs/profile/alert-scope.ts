import { OPPORTUNITY_TYPE, type TOpportunityType } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";
import { z } from "zod";

export const ALERT_SCOPE = {
	JOBS: "jobs",
	PROJECTS: "projects",
	BOTH: "both",
} as const;
export type TAlertScope = (typeof ALERT_SCOPE)[keyof typeof ALERT_SCOPE];

export const alertScopeSchema = z.enum(ALERT_SCOPE);

export const ALERT_SCOPES: readonly TAlertScope[] = [
	ALERT_SCOPE.JOBS,
	ALERT_SCOPE.PROJECTS,
	ALERT_SCOPE.BOTH,
];

export const scopeOfTypes = (types: readonly TOpportunityType[]): TAlertScope =>
	match([
		A.includes(types, OPPORTUNITY_TYPE.JOB),
		A.includes(types, OPPORTUNITY_TYPE.FREELANCE_PROJECT),
	])
		.with([true, false], () => ALERT_SCOPE.JOBS)
		.with([false, true], () => ALERT_SCOPE.PROJECTS)
		.otherwise(() => ALERT_SCOPE.BOTH);

export const typesOfScope = (scope: TAlertScope): TOpportunityType[] =>
	match(scope)
		.with(ALERT_SCOPE.JOBS, (): TOpportunityType[] => [OPPORTUNITY_TYPE.JOB])
		.with(ALERT_SCOPE.PROJECTS, (): TOpportunityType[] => [
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		])
		.with(ALERT_SCOPE.BOTH, (): TOpportunityType[] => [
			OPPORTUNITY_TYPE.JOB,
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		])
		.exhaustive();

export const scopeIncludesJobs = (scope: TAlertScope): boolean =>
	scope !== ALERT_SCOPE.PROJECTS;

export const scopeIncludesProjects = (scope: TAlertScope): boolean =>
	scope !== ALERT_SCOPE.JOBS;
