import { OPERATIONS_LABEL_MESSAGE } from "./ui-message-labels.ts";
import { OPERATIONS_PAGE_MESSAGE } from "./ui-message-pages.ts";
import { OPERATIONS_SOURCE_MESSAGE } from "./ui-message-sources.ts";

export const OPERATIONS_UI_MESSAGE = {
	TITLE: "Operations",
	...OPERATIONS_LABEL_MESSAGE,
	...OPERATIONS_SOURCE_MESSAGE,
	...OPERATIONS_PAGE_MESSAGE,
} as const;
