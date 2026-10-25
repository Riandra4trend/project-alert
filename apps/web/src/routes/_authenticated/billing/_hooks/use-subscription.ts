import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { orpc } from "#/libs/orpc/client.ts";
import type { TClientErrors, TClientOutputs } from "#/libs/orpc/types.ts";

type TSubscriptionOut = TClientOutputs["subscription"];
type TSubscriptionErr = TClientErrors["subscription"];

export type TSummaryQuery = UseQueryResult<
	TSubscriptionOut["me"],
	TSubscriptionErr["me"]
>;

export type TPlansQuery = UseQueryResult<
	TSubscriptionOut["plans"],
	TSubscriptionErr["plans"]
>;

export const useSubscriptionSummary = (): TSummaryQuery =>
	useQuery(orpc.subscription.me.queryOptions());

export const useSubscriptionPlans = (): TPlansQuery =>
	useQuery(orpc.subscription.plans.queryOptions());

export const useRenderNow = (): Date => useState((): Date => new Date())[0];
