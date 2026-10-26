import { CURRENCY, type TCountryCode, type TCurrency } from "@app/schemas";

export type TDemoClientPlace = {
	country: TCountryCode;
	location: string;
	eligibility: string | null;
	currency: TCurrency;
	pay: number;
};

export const DEMO_CLIENT_PLACES: readonly TDemoClientPlace[] = [
	{
		country: "US",
		location: "Remote",
		eligibility: "Worldwide",
		currency: CURRENCY.USD,
		pay: 1,
	},
	{
		country: "US",
		location: "Remote (United States)",
		eligibility: "United States only",
		currency: CURRENCY.USD,
		pay: 1,
	},
	{
		country: "GB",
		location: "Remote",
		eligibility: "Worldwide",
		currency: CURRENCY.GBP,
		pay: 0.8,
	},
	{
		country: "DE",
		location: "Remote (Europe)",
		eligibility: "Europe",
		currency: CURRENCY.EUR,
		pay: 0.9,
	},
	{
		country: "NL",
		location: "Remote",
		eligibility: null,
		currency: CURRENCY.EUR,
		pay: 0.9,
	},
	{
		country: "AU",
		location: "Remote",
		eligibility: "Worldwide",
		currency: CURRENCY.AUD,
		pay: 1.45,
	},
	{
		country: "CA",
		location: "Remote (North America)",
		eligibility: "North America",
		currency: CURRENCY.CAD,
		pay: 1.35,
	},
	{
		country: "SG",
		location: "Remote (APAC)",
		eligibility: "APAC",
		currency: CURRENCY.SGD,
		pay: 1.3,
	},
];
