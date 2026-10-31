import { A } from "@mobily/ts-belt";
import { MAIL_MESSAGE } from "./mail-messages.ts";
import type { TMailMessage } from "./mailer.ts";
import {
	opportunityFrameHtml,
	opportunityFrameText,
	opportunityItemHtml,
	opportunityItemText,
	opportunityMailHeaders,
	type TOpportunityMailFrame,
	type TOpportunityMailItem,
} from "./opportunity-mail-item.ts";

export type TOpportunityDigestMailInput = TOpportunityMailFrame & {
	items: readonly TOpportunityMailItem[];
};

export const opportunityDigestMailBuild = (
	input: TOpportunityDigestMailInput,
): TMailMessage => ({
	to: input.to,
	subject: `${MAIL_MESSAGE.OPPORTUNITY_DIGEST_SUBJECT} (${input.items.length})`,
	text: opportunityFrameText(
		input,
		MAIL_MESSAGE.OPPORTUNITY_DIGEST_INTRO,
		A.map(input.items, opportunityItemText),
	),
	html: opportunityFrameHtml(
		input,
		MAIL_MESSAGE.OPPORTUNITY_DIGEST_INTRO,
		A.map(input.items, opportunityItemHtml),
	),
	headers: opportunityMailHeaders(input.links),
});
