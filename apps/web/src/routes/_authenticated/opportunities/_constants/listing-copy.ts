import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TListingKind } from "#/libs/opportunity/listing-search.ts";

type TListingCopy = {
	title: string;
	description: string;
};

export const LISTING_COPY: Readonly<Record<TListingKind, TListingCopy>> = {
	all: {
		title: OPPORTUNITY_UI_MESSAGE.ALL_TITLE,
		description: OPPORTUNITY_UI_MESSAGE.ALL_DESCRIPTION,
	},
	job: {
		title: OPPORTUNITY_UI_MESSAGE.JOBS_TITLE,
		description: OPPORTUNITY_UI_MESSAGE.JOBS_DESCRIPTION,
	},
	project: {
		title: OPPORTUNITY_UI_MESSAGE.PROJECTS_TITLE,
		description: OPPORTUNITY_UI_MESSAGE.PROJECTS_DESCRIPTION,
	},
};
