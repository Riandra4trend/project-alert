import type { Effect } from "effect";
import { classifyOpportunityType } from "#/source/domain/normalization/employment.ts";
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
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";

const WHO_IS_HIRING = /^Ask HN: Who is hiring\? \([A-Za-z]+ \d{4}\)$/;
const MIN_SEGMENTS = 2;

const toInput = (
	comment: THnItem,
	thread: THnItem,
	sourceId: string,
): TDraftInput | null => {
	const posting = parsePosting(firstLineOf(comment.text ?? ""), true);
	return posting.segments.length < MIN_SEGMENTS
		? null
		: hnDraftInput(
				comment,
				thread,
				sourceId,
				posting,
				classifyOpportunityType(posting.segments),
			);
};

export const hnWhoIsHiringAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.HN_WHOISHIRING,
	allowedHosts: [HN_API_HOST],
	credential: null,
	collect: (
		context: TAdapterContext,
	): Effect.Effect<TAdapterOutput, EAdapterFailure> =>
		collectHnThread(context, WHO_IS_HIRING, toInput),
};
