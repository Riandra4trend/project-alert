import { PROFILE_UI_FIELD_MESSAGE } from "./ui-field-message.ts";
import { PROFILE_UI_SECTION_MESSAGE } from "./ui-section-message.ts";

export const PROFILE_UI_MESSAGE = {
	TITLE: "Profile and preferences",
	DESCRIPTION:
		"Tell us what you do and what you are looking for. Every alert is matched against this profile.",
	SAVE: "Save profile",
	SAVING: "Saving...",
	SAVED: "Profile saved",
	UNSAVED: "You have unsaved changes",
	SECTION: PROFILE_UI_SECTION_MESSAGE,
	FIELD: PROFILE_UI_FIELD_MESSAGE,
	COMPLETENESS: {
		TITLE: "Profile completeness",
		NEXT_STEP: "Next step:",
		DONE: "Your profile is complete. Nice work.",
		WELCOME_TITLE: "Welcome to your career profile",
		WELCOME_BODY:
			"Alerts are matched against your profile, so you will not get any until you save it. Fill in what you can now and refine it at any time.",
	},
	TIP: {
		skills: "add at least five skills, they are the strongest matching signal",
		headline: "add a headline that sums up what you do",
		summary: "add a short summary of your experience",
		seniority: "set your seniority",
		location: "say where you can work, or turn on remote only",
		categories: "pick the categories you work in",
		interests: "add keywords or industries you care about",
		work_setup: "set a remote preference or preferred countries or regions",
		experience: "add your years of experience",
		compensation: "set a minimum salary, project budget or hourly rate",
	},
	SCOPE: {
		jobs: {
			LABEL: "Jobs only",
			DESCRIPTION: "You will get alerts for jobs only",
		},
		projects: {
			LABEL: "Freelance projects only",
			DESCRIPTION: "You will get alerts for freelance projects only",
		},
		both: {
			LABEL: "Both",
			DESCRIPTION: "You will get alerts for both jobs and freelance projects",
		},
	},
	THRESHOLD: {
		broad: {
			LABEL: "Broad",
			DESCRIPTION:
				"More alerts, including some that are only loosely related to your profile",
		},
		balanced: {
			LABEL: "Balanced",
			DESCRIPTION: "The default: a good mix of volume and relevance",
		},
		strict: {
			LABEL: "Strict",
			DESCRIPTION: "Fewer alerts, only opportunities that closely match you",
		},
		custom: {
			LABEL: "Custom",
			DESCRIPTION: "Your saved threshold. Pick a preset above to replace it",
		},
	},
	ISSUE: {
		empty: "Type something first",
		too_long: "That entry is too long",
		duplicate: "Already added",
		limit: "You reached the limit for this list",
		taxonomy: "This skill is in the list, pick it from the matches",
	},
	ERROR: {
		NUMBER: "Enter a number of zero or more",
		YEARS: "Enter whole years from 0 to",
		TOO_LONG: "Too long, the maximum is",
		CHARACTERS: "characters",
	},
} as const;
