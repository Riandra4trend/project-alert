import { ALERTS_HISTORY_MESSAGE } from "./ui-history-message.ts";
import { ALERTS_MATCHES_MESSAGE } from "./ui-matches-message.ts";
import { ALERTS_SETTINGS_MESSAGE } from "./ui-settings-message.ts";
import { ALERTS_UNSUBSCRIBE_MESSAGE } from "./ui-unsubscribe-message.ts";

export const ALERTS_UI_MESSAGE = {
	TITLE: "My alerts",
	DESCRIPTION:
		"Opportunities matched to your profile, what was sent, and how alerts reach you.",
	TABS_LABEL: "Alert sections",
	TAB_MATCHES: "Matches",
	TAB_HISTORY: "History",
	TAB_SETTINGS: "Settings",
	PAGE: "Page",
	OF: "of",
	PREVIOUS_PAGE: "Previous",
	NEXT_PAGE: "Next",
	PAGINATION_LABEL: "Pagination",
	MATCHES: ALERTS_MATCHES_MESSAGE,
	HISTORY: ALERTS_HISTORY_MESSAGE,
	SETTINGS: ALERTS_SETTINGS_MESSAGE,
	UNSUBSCRIBE: ALERTS_UNSUBSCRIBE_MESSAGE,
} as const;
