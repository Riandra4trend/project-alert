import { z } from "zod";

export const CURRENCY = {
	USD: "USD",
	EUR: "EUR",
	GBP: "GBP",
	CAD: "CAD",
	AUD: "AUD",
	NZD: "NZD",
	SGD: "SGD",
	CHF: "CHF",
	SEK: "SEK",
	NOK: "NOK",
	DKK: "DKK",
	PLN: "PLN",
	CZK: "CZK",
	INR: "INR",
	JPY: "JPY",
	HKD: "HKD",
	BRL: "BRL",
	MXN: "MXN",
	ZAR: "ZAR",
	AED: "AED",
	IDR: "IDR",
	PHP: "PHP",
	MYR: "MYR",
} as const;

export type TCurrency = (typeof CURRENCY)[keyof typeof CURRENCY];

export const currencySchema = z.enum(CURRENCY);
