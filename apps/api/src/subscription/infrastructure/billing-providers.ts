import { BILLING_PROVIDER, type TBillingProvider } from "@app/schemas";
import { Layer } from "effect";
import { match } from "ts-pattern";
import {
	BillingProviders,
	type TBillingProviderAdapter,
	type TBillingProviders,
} from "#/subscription/domain/billing-provider.ts";
import {
	developmentBillingProviderCreate,
	type TDevelopmentBillingSettings,
} from "#/subscription/infrastructure/development-billing-provider.ts";
import { env } from "#/platform/config/env.ts";
import { NODE_ENV } from "#/platform/config/env-schema.ts";

export type TBillingSettings = TDevelopmentBillingSettings & {
	production: boolean;
	defaultCode: TBillingProvider;
};

export const billingProvidersCreate = (
	settings: TBillingSettings,
): TBillingProviders => {
	const development = settings.production
		? null
		: developmentBillingProviderCreate(settings);

	return {
		defaultCode: settings.defaultCode,
		checkoutProvider: development,
		providerOf: (code): TBillingProviderAdapter | null =>
			match(code)
				.with(
					BILLING_PROVIDER.DEVELOPMENT,
					(): TBillingProviderAdapter | null => development,
				)
				.otherwise((): null => null),
	};
};

export const billingProvidersLayer = Layer.sync(
	BillingProviders,
	(): TBillingProviders =>
		billingProvidersCreate({
			production: env.NODE_ENV === NODE_ENV.PRODUCTION,
			webOrigin: env.WEB_ORIGIN,
			webhookSecret: env.BILLING_WEBHOOK_SECRET ?? null,
			defaultCode: env.BILLING_PROVIDER,
		}),
);
