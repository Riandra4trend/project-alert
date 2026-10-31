import { describe, expect, it } from "vitest";
import {
	canonicalUrl,
	isWebUrl,
} from "#/source/domain/normalization/canonical-url.ts";
import { fixMojibake } from "#/source/domain/normalization/fix-mojibake.ts";
import {
	htmlToText,
	inlineText,
	normalizePlainText,
} from "#/source/domain/normalization/html-to-text.ts";

describe("htmlToText", () => {
	it("turns block elements into line breaks and decodes entities", (): void => {
		const result = htmlToText(
			"<h2>About</h2><p>We&#x27;re hiring &amp; growing</p><ul><li>Rust</li><li>Go</li></ul>Line<br>break",
		);
		expect(result).toEqual({
			text: "About\n\nWe're hiring & growing\n\n- Rust\n\n- Go\n\nLine\nbreak",
			truncated: false,
		});
	});

	it("drops scripts, styles, comments and every tag", (): void => {
		const result = htmlToText(
			'<style>p{color:red}</style><script>alert(1)</script><!-- note --><p><a href="x" onclick="y">Apply</a> <img src="z"></p>',
		);
		expect(result.text).toBe("Apply");
	});

	it("collapses whitespace and non-breaking spaces", (): void => {
		expect(htmlToText("<p>  a \u00a0\t b  </p>\n\n\n\n<p>c</p>").text).toBe(
			"a b\n\nc",
		);
	});

	it("caps the text and reports truncation", (): void => {
		expect(htmlToText("<p>abcdef</p>", 4)).toEqual({
			text: "abcd",
			truncated: true,
		});
		expect(normalizePlainText("plain  text <b>kept</b>")).toEqual({
			text: "plain text <b>kept</b>",
			truncated: false,
		});
	});

	it("renders inline text on one line", (): void => {
		expect(inlineText("Aisles &amp; <b>Abroad</b>\n now")).toBe(
			"Aisles & Abroad now",
		);
	});
});

describe("fixMojibake", () => {
	it("repairs UTF-8 decoded as Latin-1 or Windows-1252", (): void => {
		expect(fixMojibake("You\u00e2\u0080\u0099ll")).toBe("You\u2019ll");
		expect(fixMojibake("You\u00e2\u20ac\u2122ll")).toBe("You\u2019ll");
		expect(fixMojibake("caf\u00c3\u00a9")).toBe("caf\u00e9");
	});

	it("leaves correct text untouched", (): void => {
		expect(fixMojibake("caf\u00e9 \u2014 na\u00efve \u00c2")).toBe(
			"caf\u00e9 \u2014 na\u00efve \u00c2",
		);
		expect(fixMojibake("plain ascii")).toBe("plain ascii");
	});
});

describe("canonicalUrl", () => {
	it("lowercases the host and drops tracking parameters and fragments", (): void => {
		expect(
			canonicalUrl(
				"https://RemoteOK.com/remote-jobs/a?utm_source=api&ref=x&gclid=1&fbclid=2#apply",
			),
		).toBe("https://remoteok.com/remote-jobs/a?ref=x");
	});

	it("rejects non-web schemes and invalid input", (): void => {
		expect(canonicalUrl("mailto:jobs@example.com")).toBeNull();
		expect(canonicalUrl("javascript:alert(1)")).toBeNull();
		expect(canonicalUrl("not a url")).toBeNull();
		expect(isWebUrl("http://example.com")).toBe(true);
		expect(isWebUrl("ftp://example.com")).toBe(false);
	});
});
