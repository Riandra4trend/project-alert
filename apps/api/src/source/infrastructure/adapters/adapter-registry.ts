import type { TSourceAdapter } from "#/source/domain/source-adapter.ts";
import {
	SOURCE_ADAPTER_KEY,
	type TSourceAdapterKey,
} from "#/source/infrastructure/adapters/adapter-keys.ts";
import { arbeitnowAdapter } from "#/source/infrastructure/adapters/arbeitnow-adapter.ts";
import { freelancerAdapter } from "#/source/infrastructure/adapters/freelancer-adapter.ts";
import { himalayasAdapter } from "#/source/infrastructure/adapters/himalayas-adapter.ts";
import { hnFreelancerAdapter } from "#/source/infrastructure/adapters/hn-freelancer-adapter.ts";
import { hnWhoIsHiringAdapter } from "#/source/infrastructure/adapters/hn-whoishiring-adapter.ts";
import { jobicyAdapter } from "#/source/infrastructure/adapters/jobicy-adapter.ts";
import { remoteOkAdapter } from "#/source/infrastructure/adapters/remoteok-adapter.ts";
import { weWorkRemotelyAdapter } from "#/source/infrastructure/adapters/weworkremotely-adapter.ts";

export const SOURCE_ADAPTERS: Readonly<Record<string, TSourceAdapter>> = {
	[SOURCE_ADAPTER_KEY.ARBEITNOW]: arbeitnowAdapter,
	[SOURCE_ADAPTER_KEY.REMOTEOK]: remoteOkAdapter,
	[SOURCE_ADAPTER_KEY.WEWORKREMOTELY]: weWorkRemotelyAdapter,
	[SOURCE_ADAPTER_KEY.HIMALAYAS]: himalayasAdapter,
	[SOURCE_ADAPTER_KEY.JOBICY]: jobicyAdapter,
	[SOURCE_ADAPTER_KEY.HN_WHOISHIRING]: hnWhoIsHiringAdapter,
	[SOURCE_ADAPTER_KEY.HN_FREELANCER]: hnFreelancerAdapter,
	[SOURCE_ADAPTER_KEY.FREELANCER]: freelancerAdapter,
} satisfies Record<TSourceAdapterKey, TSourceAdapter>;
