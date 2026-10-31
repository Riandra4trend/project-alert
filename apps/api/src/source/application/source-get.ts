import { SOURCE_MESSAGE } from "@app/messages";
import type { TSource, TSourceIdInput } from "@app/schemas";
import { Clock, Effect } from "effect";
import { toSourceDto } from "#/source/application/to-source-dto.ts";
import { SourceRepo, type TSourceRepoId } from "#/source/domain/source.ts";
import {
	SourceAdapterRegistry,
	type TSourceAdapterRegistryId,
} from "#/source/domain/source-adapter-registry.ts";
import { healthWindowStart } from "#/source/domain/source-health.ts";
import { type EDatabase, ENotFound } from "#/shared/errors.ts";

export const sourceGet = Effect.fn("sourceGet")(function* (
	input: TSourceIdInput,
): Effect.fn.Return<
	TSource,
	ENotFound | EDatabase,
	TSourceRepoId | TSourceAdapterRegistryId
> {
	const sources = yield* SourceRepo;
	const registry = yield* SourceAdapterRegistry;
	const nowMs = yield* Clock.currentTimeMillis;
	const found = yield* sources.findWithStats(
		input.id,
		healthWindowStart(new Date(nowMs)),
	);

	if (found === null) {
		return yield* new ENotFound({ message: SOURCE_MESSAGE.NOT_FOUND });
	}

	return toSourceDto(found, registry);
});
