import { MAIL_MESSAGE } from "./mail-messages.ts";
import type { TMailMessage } from "./mailer.ts";
import {
	mailHeaderSafe,
	opportunityFrameHtml,
	opportunityFrameText,
	opportunityItemHtml,
	opportunityItemText,
	opportunityMailHeaders,
	type TOpportunityMailFrame,
	type TOpportunityMailItem,
} from "./opportunity-mail-item.ts";

export type TOpportunityAlertMailInput = TOpportunityMailFrame & {
	item: TOpportunityMailItem;
};

export const opportunityAlertMailBuild = (
	input: TOpportunityAlertMailInput,
): TMailMessage => ({
	to: input.to,
	subject: mailHeaderSafe(
		`${MAIL_MESSAGE.OPPORTUNITY_ALERT_SUBJECT_PREFIX} ${input.item.title}`,
	),
	text: opportunityFrameText(input, MAIL_MESSAGE.OPPORTUNITY_ALERT_INTRO, [
		opportunityItemText(input.item),
	]),
	html: opportunityFrameHtml(input, MAIL_MESSAGE.OPPORTUNITY_ALERT_INTRO, [
		opportunityItemHtml(input.item),
	]),
	headers: opportunityMailHeaders(input.links),
});
