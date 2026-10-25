import { describe, expect, it } from "vitest";
import { MAIL_MESSAGE } from "./mail-messages.ts";
import { opportunityAlertMailBuild } from "./opportunity-alert-mail.ts";
import { opportunityDigestMailBuild } from "./opportunity-digest-mail.ts";
import {
	LIST_UNSUBSCRIBE_ONE_CLICK,
	MAIL_HEADER,
	type TOpportunityMailItem,
} from "./opportunity-mail-item.ts";

const ITEM: TOpportunityMailItem = {
	title: "Senior <script>alert(1)</script> Engineer",
	organizationName: null,
	typeLabel: "Job",
	sourceName: "Board & Co",
	sourceAttribution: 'Data from "Board"',
	originalUrl: "https://board.test/jobs/1?a=1&b=2",
	compensation: null,
	location: null,
	remote: null,
	score: 87,
	reasons: ["Skills: <b>TypeScript</b>"],
	detailUrl: "https://app.test/app/opportunities/abc",
};

const LINKS = {
	manageUrl: "https://app.test/app/alerts",
	unsubscribeUrl: "https://app.test/app/unsubscribe?token=tok",
	oneClickUrl: "https://app.test/api/notifications/unsubscribe/tok",
};

const INPUT = {
	to: "member@test.app",
	name: "Member <x>",
	brand: "Brand",
	links: LINKS,
	item: ITEM,
};

describe("opportunityAlertMailBuild", () => {
	it("escapes every external string in the html part", (): void => {
		const { html } = opportunityAlertMailBuild(INPUT);

		expect(html).not.toContain("<script>");
		expect(html).not.toContain("<b>TypeScript</b>");
		expect(html).toContain("&lt;script&gt;");
		expect(html).toContain("Board &amp; Co");
		expect(html).toContain("&quot;Board&quot;");
		expect(html).toContain("Member &lt;x&gt;");
		expect(html).toContain("https://board.test/jobs/1?a=1&amp;b=2");
	});

	it("says unknown fields are not specified instead of guessing", (): void => {
		const { text } = opportunityAlertMailBuild(INPUT);
		const unknown = MAIL_MESSAGE.OPPORTUNITY_NOT_SPECIFIED;

		expect(text).toContain(
			`${MAIL_MESSAGE.OPPORTUNITY_FIELD_ORGANIZATION} ${unknown}`,
		);
		expect(text).toContain(
			`${MAIL_MESSAGE.OPPORTUNITY_FIELD_COMPENSATION} ${unknown}`,
		);
		expect(text).toContain(
			`${MAIL_MESSAGE.OPPORTUNITY_FIELD_LOCATION} ${unknown}`,
		);
		expect(text).toContain(
			`${MAIL_MESSAGE.OPPORTUNITY_FIELD_REMOTE} ${unknown}`,
		);
	});

	it("carries attribution, links, score and reasons in plain text", (): void => {
		const { text } = opportunityAlertMailBuild(INPUT);

		expect(text).toContain(ITEM.originalUrl);
		expect(text).toContain(ITEM.detailUrl);
		expect(text).toContain(LINKS.manageUrl);
		expect(text).toContain(LINKS.unsubscribeUrl);
		expect(text).toContain('Board & Co (Data from "Board")');
		expect(text).toContain(`87 ${MAIL_MESSAGE.OPPORTUNITY_SCORE_SUFFIX}`);
		expect(text).toContain("Skills: <b>TypeScript</b>");
	});

	it("sets one-click unsubscribe headers", (): void => {
		const { headers } = opportunityAlertMailBuild(INPUT);

		expect(headers?.[MAIL_HEADER.LIST_UNSUBSCRIBE]).toBe(
			`<${LINKS.oneClickUrl}>`,
		);
		expect(headers?.[MAIL_HEADER.LIST_UNSUBSCRIBE_POST]).toBe(
			LIST_UNSUBSCRIBE_ONE_CLICK,
		);
	});

	it("keeps line breaks out of the subject", (): void => {
		const message = opportunityAlertMailBuild({
			...INPUT,
			item: { ...ITEM, title: "Line\r\nBcc: x@test.app" },
		});

		expect(message.subject).not.toMatch(/[\r\n]/);
	});

	it("shows known values as they are", (): void => {
		const { text } = opportunityAlertMailBuild({
			...INPUT,
			item: {
				...ITEM,
				organizationName: "Acme",
				compensation: "USD 100000 per year",
				remote: "Remote",
			},
		});

		expect(text).toContain(
			`${MAIL_MESSAGE.OPPORTUNITY_FIELD_ORGANIZATION} Acme`,
		);
		expect(text).toContain("USD 100000 per year");
	});
});

describe("opportunityDigestMailBuild", () => {
	it("lists every item with the count in the subject", (): void => {
		const message = opportunityDigestMailBuild({
			...INPUT,
			items: [ITEM, { ...ITEM, title: "Second" }],
		});

		expect(message.subject).toBe(
			`${MAIL_MESSAGE.OPPORTUNITY_DIGEST_SUBJECT} (2)`,
		);
		expect(message.text).toContain("Second");
		expect(message.html).not.toContain("<script>");
		expect(message.headers?.[MAIL_HEADER.LIST_UNSUBSCRIBE_POST]).toBe(
			LIST_UNSUBSCRIBE_ONE_CLICK,
		);
	});
});
