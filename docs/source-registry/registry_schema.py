"""Workbook layout and standardized values shared by build_registry.py and check_registry.py."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCES_JSON = Path(__file__).resolve().parent / "sources.json"
WORKBOOK = ROOT / "docs" / "project-alert-source-registry.xlsx"

CATEGORY = ["Job Portal", "Freelance Marketplace", "Specialist Board", "Company Careers", "Other"]
OPPORTUNITY_TYPE = ["Job", "Freelance Project", "Both"]
VERIFICATION = ["Verified", "Partially Verified", "Unverified", "Blocked", "Deprecated"]
INTEGRATION = ["Not Started", "Researching", "In Development", "Testing", "Active", "Blocked", "Disabled"]
PRIORITY = ["High", "Medium", "Low"]
YES_NO = ["Yes", "No", "Partial", "Unknown"]
TRACKER_FLAG = ["Yes", "No", "Partial", "Not Applicable"]
RESEARCH_STATUS = ["Open", "In Progress", "Complete", "Blocked"]

MVP_IDS = [
    "remotive", "arbeitnow", "remoteok", "weworkremotely", "himalayas",
    "jobicy", "freelancer", "hn-freelancer", "hn-whoishiring",
]

# Sheet name -> (table name, headers). Order is the workbook order.
SHEETS = {
    "README": ("tblReadme", ["Topic", "Details"]),
    "All Sources": ("tblAllSources", [
        "Source ID", "Source Name", "Source Category", "Opportunity Type", "Official Website URL",
        "Opportunity Listing URL", "Primary Countries or Regions", "Global Coverage",
        "Remote Opportunities Supported", "Relevant Industries", "Relevant Skills or Categories",
        "Official API Available", "RSS or Feed Available", "Public Listings Available",
        "Permitted Collection Method", "Authentication Required", "Automation Restrictions or Terms",
        "Rate Limits or Access Constraints", "Salary or Project Budget Visibility", "Verification Status",
        "Integration Status", "Integration Priority", "Research Notes", "Last Verified Date",
    ]),
    "Job Portals": ("tblJobPortals", [
        "Source ID", "Source Name", "Official URL", "Listing URL", "Countries and Regions",
        "International Coverage", "Remote-Work Support", "Employment Types", "Relevant Industries",
        "Job Categories", "Salary Information Available", "Access Method", "Automation Restrictions",
        "Verification Status", "Integration Status", "Priority", "Notes",
    ]),
    "Freelance Marketplaces": ("tblFreelanceMarketplaces", [
        "Source ID", "Marketplace Name", "Official URL", "Project Listing URL", "Countries and Regions",
        "International Coverage", "Project Categories", "Fixed-Price Projects Supported",
        "Hourly Projects Supported", "Contract or Consulting Support", "Budget Information Available",
        "Client Information Available", "Application Deadline Available", "Access Method",
        "Automation Restrictions", "Verification Status", "Integration Status", "Priority", "Notes",
    ]),
    "Source Integration Tracker": ("tblIntegrationTracker", [
        "Source ID", "Source Name", "Opportunity Type", "Adapter Implemented", "Collection Method",
        "Authentication Configured", "Collection Tested", "Pagination Tested", "Normalization Tested",
        "Deduplication Tested", "Rate Limiting Implemented", "Error Handling Implemented",
        "Last Successful Run", "Last Error", "Integration Status", "Priority", "Next Action",
    ]),
    "Countries and Coverage": ("tblCountriesCoverage", [
        "Country or Region", "Relevant Sources", "Opportunity Types", "Remote-Work Availability",
        "Eligibility Restrictions", "Common Industries", "Notes",
    ]),
    "Research Backlog": ("tblResearchBacklog", [
        "Source ID", "Source Name", "Candidate URL", "Expected Opportunity Type", "Research Status",
        "Unresolved Questions", "Potential Access Method", "Technical Risks", "Next Action", "Priority",
    ]),
}

# Columns restricted to a standardized value list (validated and given a dropdown).
ENUM_COLUMNS = {
    "Source Category": CATEGORY,
    "Opportunity Type": OPPORTUNITY_TYPE,
    "Expected Opportunity Type": OPPORTUNITY_TYPE,
    "Verification Status": VERIFICATION,
    "Integration Status": INTEGRATION,
    "Integration Priority": PRIORITY,
    "Priority": PRIORITY,
    "Research Status": RESEARCH_STATUS,
    "Global Coverage": YES_NO,
    "Remote Opportunities Supported": YES_NO,
    "Official API Available": YES_NO,
    "RSS or Feed Available": YES_NO,
    "Public Listings Available": YES_NO,
    "Authentication Required": YES_NO,
    "Salary or Project Budget Visibility": YES_NO,
    "International Coverage": YES_NO,
    "Remote-Work Support": YES_NO,
    "Salary Information Available": YES_NO,
    "Fixed-Price Projects Supported": YES_NO,
    "Hourly Projects Supported": YES_NO,
    "Contract or Consulting Support": YES_NO,
    "Budget Information Available": YES_NO,
    "Client Information Available": YES_NO,
    "Application Deadline Available": YES_NO,
    "Adapter Implemented": TRACKER_FLAG,
    "Authentication Configured": TRACKER_FLAG,
    "Collection Tested": TRACKER_FLAG,
    "Pagination Tested": TRACKER_FLAG,
    "Normalization Tested": TRACKER_FLAG,
    "Deduplication Tested": TRACKER_FLAG,
    "Rate Limiting Implemented": TRACKER_FLAG,
    "Error Handling Implemented": TRACKER_FLAG,
}

URL_COLUMNS = {
    "Official Website URL", "Opportunity Listing URL", "Official URL", "Listing URL",
    "Project Listing URL", "Candidate URL",
}

DATE_COLUMNS = {"Last Verified Date", "Last Successful Run"}

# Sheets whose Source IDs must exist in All Sources.
ID_SUB_SHEETS = ["Job Portals", "Freelance Marketplaces", "Source Integration Tracker", "Research Backlog"]

# Data rows covered by dropdowns and conditional formatting, so rows added by hand keep them.
FORMAT_LAST_ROW = 500

EM_DASH = "\u2014"
