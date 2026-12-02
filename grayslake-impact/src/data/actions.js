// Sourced strictly from sources.js and timeline.js — nothing invented.
// sourceIds must reference keys in sources.js.
export const actions = [
  {
    id: "grayslake-application-2024",
    date: "2024-09-23",
    jurisdiction: "Village of Grayslake",
    actionType: "Application Filed",
    description:
      "T5 files for village approvals. The Village FAQ dates the start of the approval process to September 23, 2024; Daily Herald reporting independently places it in September 2024.",
    outcome: "Application accepted; review process initiated.",
    sourceIds: ["villagefaq_archived", "dailyherald2026"],
    status: "complete",
    lastVerified: "June 5, 2026",
  },
  {
    id: "grayslake-approval-2025",
    date: "2025-05-06",
    jurisdiction: "Village of Grayslake",
    actionType: "Land-Use Approval",
    description:
      "Village approval process concludes. Five ordinances passed between November 19, 2024 and May 6, 2025, each unanimous among the trustees voting, covering about 473.5 acres and capping building at 10,160,000 square feet. No ordinance sets a building count; the master site plan sheet shows 18. The Village FAQ records the process as completed \u201cover an almost eight-month period between 9/23/2024 and 5/6/2025\u201d following a number of public hearings and Village Board meetings, and summarises the approvals as up to 472 acres and no more than 10,100,000 square feet in \u201cseveral individual buildings\u201d. Grayslake Mayor Elizabeth Davies cited 1,500 permanent jobs and major tax revenue during this period.",
    outcome: "Approved.",
    sourceIds: ["villagefaq_archived", "t5RecordsPacket2026", "dailyherald2026", "govtech2025"],
    status: "complete",
    lastVerified: "Sep 15, 2026",
  },
  {
    id: "grayslake-faq-litigation-2026",
    date: "2026-06-05",
    jurisdiction: "Village of Grayslake",
    actionType: "Official Statement",
    description:
      "Village FAQ updated as of June 5, 2026, stating the Village can no longer respond to further questions about the project due to pending litigation. The Daily Herald quoted the notice directly. The FAQ document itself became unreachable by August 5, 2026.",
    outcome: "Village stopped responding to project questions; litigation pending.",
    sourceIds: ["dailyherald2026"],
    status: "complete",
    lastVerified: "June 5, 2026",
  },
  {
    id: "lakecounty-legal-challenge-2026",
    date: "2026-06",
    jurisdiction: "Residents & Opposition Coalition",
    actionType: "Legal Challenge",
    description:
      "A Lake County coalition retains counsel to challenge village approvals as invalid. No filing date was confirmed at the time of the Daily Herald report.",
    outcome: "Counsel retained; challenge pending as of June 8, 2026.",
    sourceIds: ["dailyherald2026"],
    status: "pending",
    lastVerified: "June 8, 2026",
  },
  {
    id: "lakecounty-smc-review-2026",
    date: "2026-06-05",
    jurisdiction: "Lake County SMC",
    actionType: "Permit Review",
    description:
      "As of the June 5, 2026 Chicago Tribune report, Lake County's Stormwater Management Commission had not yet received a stormwater application from T5 and did not expect one for approximately one month.",
    outcome: "No application received as of June 5, 2026.",
    sourceIds: ["chitrib_june2026"],
    status: "pending",
    lastVerified: "June 5, 2026",
  },
  {
    id: "usace-wetlands-permit-2026",
    date: "2026-06-05",
    jurisdiction: "US Army Corps of Engineers",
    actionType: "Permit Application",
    description:
      "T5 applied to the U.S. Army Corps of Engineers to fill 15.75 acres of wetlands on the site. The Chicago Tribune reported that a September 2025 Lake County Stormwater Management Commission letter found that at least some of those wetlands likely fall under Army Corps jurisdiction.",
    outcome: "Application sent to the Army Corps \u201cearlier this year,\u201d the Chicago Tribune reported on June 5, 2026; indefinitely suspended by T5 in a statement the Daily Herald reported on July 31, 2026.",
    sourceIds: ["chitrib_june2026", "chitrib_jul2026", "dailyherald_jul2026"],
    status: "complete",
    lastVerified: "Oct 1, 2026",
  },
  {
    id: "usace-wetlands-suspension-2026",
    date: "2026-07-31",
    jurisdiction: "US Army Corps of Engineers",
    actionType: "Permit Application",
    description:
      "T5 indefinitely suspended its application to the U.S. Army Corps of Engineers to fill 15.75 acres of wetlands, which it called its \u201cpermit application for wetland remediation.\u201d CEO Pete Marin: \u201cGiven the extent of community questions and concerns about wetland remediation in Grayslake, we\u2019ve volunteered to indefinitely suspend our permit application for wetland remediation.\u201d Deputy Village Manager Chase Muscato said the Village \u201cstrongly advocated\u201d for withdrawal and that \u201cthe mitigation was not necessary for the project to move forward.\u201d The suspension applies to the wetland permit only; the project itself is not on hold.",
    outcome: "Application indefinitely suspended. The 15.75-acre wetland fill is not proceeding at this time.",
    sourceIds: ["dailyherald_jul2026", "chitrib_june2026"],
    status: "complete",
    lastVerified: "Oct 1, 2026",
  },
  {
    id: "grayslake-foundation-permit-2026",
    date: "2026-07-31",
    jurisdiction: "Village of Grayslake",
    actionType: "Building Permit",
    description:
      "Deputy Village Manager Chase Muscato stated that a foundation permit has been issued for the first building, and that T5 is in the \u201cadministrative technical building permit process\u201d for that building and its associated electrical facility, to be located near the water tower at Cornerstone. General site work (water mains and roads) is being carried out by the original Cornerstone developer, the Alter Group.",
    outcome: "Foundation permit issued for the first building; technical permit review ongoing.",
    sourceIds: ["dailyherald_jul2026"],
    status: "complete",
    lastVerified: "Aug 5, 2026",
  },
  {
    id: "lakecounty-moratorium-2026",
    date: "2026-06-09",
    jurisdiction: "Lake County Board",
    actionType: "Policy Change",
    description:
      "The Lake County Board approved a resolution directing the Lake County Zoning Board of Appeals to hold a public hearing on a Unified Development Ordinance amendment defining data centers and imposing an eight-month temporary moratorium on them. A Temporary Administrative Deferral on data center applications took effect immediately. On June 20, 2026 the Board voted to temporarily ban new data centers in unincorporated Lake County. This measure applies to unincorporated county land only. It does not apply to the T5 project, which sits inside the Village of Grayslake\u2019s municipal jurisdiction and was approved before the moratorium.",
    outcome: "Eight-month moratorium adopted for unincorporated Lake County. No effect on the approved T5 site.",
    sourceIds: ["lakecounty_tad2026", "lakemchenry_jun2026"],
    status: "complete",
    lastVerified: "Aug 5, 2026",
  },
  {
    id: "avon-township-resolution-2026",
    date: "2026-06",
    jurisdiction: "Avon Township",
    actionType: "Resolution",
    description:
      "Avon Township's elected board adopts a resolution calling for greater transparency and community engagement regarding the T5 development. Avon Township is a township government, not a municipality.",
    outcome: "Resolution adopted.",
    sourceIds: ["chronicle2026"],
    status: "complete",
    lastVerified: "June 26, 2026",
  },
  {
    id: "lakecounty-civil-intent-2026",
    date: "2026-06-26",
    jurisdiction: "Residents & Opposition Coalition",
    actionType: "Legal Challenge",
    description:
      "Opposition coalition signals intent to pursue civil litigation against the project. No filings had been made as of the Chronicle Media report.",
    outcome: "Intent stated; no filings confirmed as of June 26, 2026.",
    sourceIds: ["chronicle2026"],
    status: "pending",
    lastVerified: "June 26, 2026",
  },
  {
    // This page carried two entries about litigation being ANTICIPATED -
    // counsel retained, intent signalled - and none about the case that was
    // actually filed. A jurisdictional-actions page missing the live court
    // case is the first gap a reporter checking the docket would find.
    id: "circuit-court-complaint-2026",
    date: "2026-07-31",
    jurisdiction: "19th Judicial Circuit Court",
    actionType: "Legal Challenge",
    description:
      "Preservation of Community Well-being Collective LLC and nine residents of Grayslake, Mundelein and Round Lake Park filed a complaint for declaratory and injunctive relief against the Village of Grayslake, T5 Data Centers LLC and Alter Asset Management Company. Case No. 2026CH00000171, Chancery Division, file-stamped 6:29 PM. Four counts: ultra vires municipal action, substantive due process and procedural due process under the Illinois Constitution, and the Illinois Open Meetings Act. The complaint asks the court to declare the 2024\u20132025 approvals invalid, void the development agreement, and permanently bar further permits issued in reliance on them. These are allegations; no defendant had answered and no court had ruled.",
    outcome: "Filed and pending. An initial status hearing was set for October 30, 2026 at 9:00 a.m. in Lake County Courtroom 301. According to a Village statement, the court heard arguments on the Village’s motion to dismiss on November 6, 2026, and the judge said she will issue a written ruling by December 30. This site had found no ruling on any count as of December 1, 2026.",
    sourceIds: ["complaint2026", "scannerLawsuit2026", "villagePressRelease1106_2026"],
    status: "pending",
    lastVerified: "Dec 1, 2026",
  },
  {
    id: "grayslake-special-session-canceled-2026",
    date: "2026-08-19",
    jurisdiction: "Village of Grayslake",
    actionType: "Official Statement",
    description:
      "The Village of Grayslake announced on August 17, 2026 a one-time extended public comment session on the approved data center campus for Thursday, August 20 at 6 pm at the University Center of Lake County. On August 19, 2026 the Village announced that the session \u201chas been postponed,\u201d stating that the University Center \u201chas informed the Village that it can no longer host the meeting\u201d and that \u201crecent social media posts, and other information, over the past 24 hours have raised safety concerns about the session.\u201d The August 17 release announced pre-entry screening for attendees and a prohibition on bags, backpacks and similar items inside the Village Hall at Board meetings starting August 18.",
    outcome: "Session postponed before it was held. Public safety measures in place at Board meetings from August 18.",
    sourceIds: ["villagePressRelease0817_2026", "villagePressRelease0819_2026"],
    status: "complete",
    lastVerified: "Oct 1, 2026",
  },
  {
    id: "illinois-dceo-incentive-suspension-2026",
    date: "2026-06-05",
    jurisdiction: "State of Illinois",
    actionType: "Policy Change",
    description:
      "Governor directs DCEO to stop processing new data center tax incentive applications, effective July 1, 2026. No stated duration for the suspension appears on the DCEO page.",
    outcome: "New applications suspended effective July 1, 2026.",
    sourceIds: ["dceo2026"],
    status: "complete",
    lastVerified: "June 5, 2026",
  },
]
