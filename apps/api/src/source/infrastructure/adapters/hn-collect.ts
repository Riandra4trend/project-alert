import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import { SOURCE_MESSAGE } from "@app/messages";
import { Effect } from "effect";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import { buildDraft } from "#/source/domain/normalization/draft-builder.ts";
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";
import type {
	TAdapterContext,
	TAdapterOutput,
} from "#/source/domain/source-adapter.ts";
import type { EAdapterFailure } from "#/source/infrastructure/adapters/adapter-support.ts";
import {
	fetchHnItem,
	findThread,
	type THnItem,
} from "#/source/infrastructure/adapters/hn-thread.ts";

export type THnCommentMapper = (
	comment: THnItem,
	thread: THnItem,
	sourceId: string,
) => TDraftInput | null;

const isPosting = (item: THnItem | null, thread: THnItem): item is THnItem =>
	item !== null &&
	item.deleted !== true &&
	item.dead !== true &&
	item.parent === thread.id &&
	(item.text ?? "").trim().length > 0;

export const collectHnThread = Effect.fnUntraced(function* (
	context: TAdapterContext,
	title: RegExp,
	toInput: THnCommentMapper,
): Effect.fn.Return<TAdapterOutput, EAdapterFailure> {
	const thread = yield* findThread(context, title);
	if (thread === null) {
		return {
			drafts: [],
			invalid: 0,
			pages: 0,
			warnings: [SOURCE_MESSAGE.ADAPTER_NO_CURRENT_THREAD],
		};
	}
	const unknownIds = A.filter(
		thread.kids ?? [],
		(id): boolean => !context.isKnown(String(id)),
	);
	const candidates = A.take(unknownIds, Math.max(0, context.config.maxRecords));
	const items = yield* Effect.forEach(
		candidates,
		(id): Effect.Effect<THnItem | null, EAdapterFailure> =>
			fetchHnItem(context, id),
		{ concurrency: Math.max(1, context.config.concurrency) },
	);
	const inputs = presentOnly(
		A.map(
			A.filter(items, (item): boolean => isPosting(item, thread)),
			(item): TDraftInput | null =>
				item === null ? null : toInput(item, thread, context.config.sourceId),
		),
	);
	const drafts = presentOnly(
		A.map(inputs, (input): TOpportunityDraft | null =>
			buildDraft(input, context.now),
		),
	);
	return {
		drafts,
		invalid: A.length(inputs) - A.length(drafts),
		pages: 1,
		warnings: [],
	};
});
