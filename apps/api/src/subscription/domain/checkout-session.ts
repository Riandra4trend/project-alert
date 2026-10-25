import type { TBillingProvider, TCheckoutStatus } from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TRowLock } from "#/shared/row-lock.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export const CHECKOUT_SESSION_TTL_MS = 3_600_000;

export type TCheckoutSessionDraft = {
	id: string;
	userId: string;
	planCode: string;
	provider: TBillingProvider;
	providerSessionId: string | null;
	expiresAt: Date;
};

export type TCheckoutSessionRow = TCheckoutSessionDraft & {
	status: TCheckoutStatus;
	completedAt: Date | null;
	createdAt: Date;
};

export type TCheckoutSessionRepo = {
	create: (
		draft: TCheckoutSessionDraft,
	) => Effect.Effect<TCheckoutSessionRow, EDatabase>;
	findById: (
		id: string,
		lock?: TRowLock,
	) => Effect.Effect<TCheckoutSessionRow | null, EDatabase>;
	markStatus: (
		id: string,
		status: TCheckoutStatus,
		completedAt: Date | null,
	) => Effect.Effect<void, EDatabase>;
};

export type TCheckoutSessionRepoId = TServiceId<
	typeof REPO_TAG.CHECKOUT_SESSION
>;

export const CheckoutSessionRepo = Context.Service<
	TCheckoutSessionRepoId,
	TCheckoutSessionRepo
>(REPO_TAG.CHECKOUT_SESSION);
