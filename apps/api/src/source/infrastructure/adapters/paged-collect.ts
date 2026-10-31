import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import type {
	TAdapterContext,
	TAdapterOutput,
} from "#/source/domain/source-adapter.ts";
import type { EAdapterParse, EFetch } from "#/source/domain/source-errors.ts";
import type { TMappedItems } from "#/source/infrastructure/adapters/adapter-support.ts";

export type TPageResult<TCursor> = {
	mapped: TMappedItems;
	next: TCursor | null;
};

export const collectPages = Effect.fnUntraced(function* <TCursor>(
	context: TAdapterContext,
	first: TCursor,
	loadPage: (
		cursor: TCursor,
	) => Effect.Effect<TPageResult<TCursor>, EFetch | EAdapterParse>,
): Effect.fn.Return<TAdapterOutput, EFetch | EAdapterParse> {
	const maxPages = Math.max(1, context.config.maxPages);
	const maxRecords = Math.max(0, context.config.maxRecords);
	let cursor: TCursor | null = first;
	let pages = 0;
	let invalid = 0;
	let drafts: readonly TOpportunityDraft[] = [];
	while (cursor !== null && pages < maxPages && A.length(drafts) < maxRecords) {
		const page: TPageResult<TCursor> = yield* loadPage(cursor);
		pages += 1;
		invalid += page.mapped.invalid;
		drafts = A.concat(drafts, page.mapped.drafts);
		cursor = page.next;
	}
	return {
		drafts: A.take(drafts, maxRecords),
		invalid,
		pages,
		warnings: [],
	};
});
