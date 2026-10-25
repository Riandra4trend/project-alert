import { OPPORTUNITY_TYPE } from "@app/schemas";
import type { Effect } from "effect";
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";
import type {
	TAdapterContext,
	TAdapterOutput,
	TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import { SOURCE_ADAPTER_KEY } from "#/source/infrastructure/adapters/adapter-keys.ts";
import type { EAdapterFailure } from "#/source/infrastructure/adapters/adapter-support.ts";
import { collectHnThread } from "#/source/infrastructure/adapters/hn-collect.ts";
import { hnDraftInput } from "#/source/infrastructure/adapters/hn-input.ts";
import {
	firstLineOf,
	parsePosting,
} from "#/source/infrastructure/adapters/hn-posting.ts";
import {
	HN_API_HOST,
	type THnItem,
} from "#/source/infrastructure/adapters/hn-thread.ts";

const FREELANCER_THREAD =
	/^Ask HN: Freelancer\? Seeking freelancer\? \([A-Za-z]+ \d{4}\)$/;
const SEEKING_FREELANCER = /^\s*seeking\s+freelancers?\b[\s:|,\u2013\u2014-]*/i;
const EMPTY = "";

const toInput = (
	comment: THnItem,
	thread: THnItem,
	sourceId: string,
): TDraftInput | null => {
	const firstLine = firstLineOf(comment.text ?? EMPTY);
	return SEEKING_FREELANCER.test(firstLine)
		? hnDraftInput(
				comment,
				thread,
				sourceId,
				parsePosting(firstLine.replace(SEEKING_FREELANCER, EMPTY), false),
				OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			)
		: null;
};

export const hnFreelancerAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.HN_FREELANCER,
	allowedHosts: [HN_API_HOST],
	credential: null,
	collect: (
		context: TAdapterContext,
	): Effect.Effect<TAdapterOutput, EAdapterFailure> =>
		collectHnThread(context, FREELANCER_THREAD, toInput),
};
