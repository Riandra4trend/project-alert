import { Effect } from "effect";
import type { TAppRuntimeServices } from "#/bootstrap/compose.ts";
import { sourceModule } from "#/source/index.ts";
import { subscriptionModule } from "#/subscription/index.ts";
import type { EDatabase } from "#/shared/errors.ts";

export type TCatalogsReport = {
	plansInserted: number;
	sourcesInserted: number;
};

export const catalogsEnsure = (): Effect.Effect<
	TCatalogsReport,
	EDatabase,
	TAppRuntimeServices
> =>
	Effect.all({
		plansInserted: subscriptionModule.planCatalogEnsure(),
		sourcesInserted: sourceModule.catalogEnsure(),
	});
