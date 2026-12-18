/**
 * Handoff report helpers.
 */
import { getCompletionStats,formatDailySupportEvents } from "./documentationHelpers.js";
import {careReviewActivityCounts,quantitativeAmendmentCount} from "./careReviewEvents.js";
import {normalizeBedCheckNights,nightSummary,nightRangeSummary,precedingNightDate} from "./unitBedChecks.js";
import {careScheduleAt} from "./careSchedule.js";
import {careTimeline} from "./careObservations.js";
import {careReviewCounts} from "./datedReview.js";
import {dailyNoteState,reviewCounts} from "./workspaceReview.js";
import {descriptiveHandoffLines} from "./descriptiveReport.js";

/** Build the staff handoff text for the selected event day; descriptive records have an explicit recording cutoff. */
export function buildHandoffReport({
  profile,
  activities,
  scheduleRecorded=true,
  dailyEvidence=null,
  dailyNote,
  supportEvents,
  progressGoals,
  checkIns,
  regulationPlan,
  descriptiveAsOf=Date.now(),
}) {
  const stats = dailyEvidence?.stats??getCompletionStats(activities);
  const name = profile?.name ?? "Selected profile";
  const latestCheckIn = Array.isArray(checkIns) ? checkIns[checkIns.length - 1] : null;
  const counts=careReviewCounts(careTimeline(profile),dailyNote?.date,careScheduleAt(profile,dailyNote?.date).schedule);
  const careReviews=careReviewActivityCounts(profile,dailyNote?.date);
  const nights=normalizeBedCheckNights(profile?.bedCheckNights);
  let priorDate;try{priorDate=precedingNightDate(dailyNote?.date);}catch{/* no valid date */}
  const night=nights.find(n=>n.date===dailyNote?.date);
  const priorNight=nights.find(n=>n.date===priorDate);
  const morning=priorNight?nightSummary(priorNight):null;
  const morningRange=priorNight?nightRangeSummary(priorNight):null;
  const bedChecks=night?nightSummary(night):null;
  const range=night?nightRangeSummary(night):null;
  const review=reviewCounts(profile,activities,dailyNote);
  const activeGoals = (progressGoals ?? []).filter((goal) => goal.isActive !== false);

  return [
    "AccessFlow Handoff Report",
    `Member: ${name}`,
    `Date: ${dailyNote?.date ?? ""}`,
    "",
    "Schedule:",
    ...(dailyEvidence?[dailyEvidence.scheduleLabel+". Checklist marks do not establish independent performance. Current saved records, not immutable as-of history."]:[]),
    scheduleRecorded?`${stats.completedActivities}/${stats.totalActivities} activities complete.`:"No saved schedule for this date; undated legacy activities excluded.",
    scheduleRecorded?`${stats.completedSteps}/${stats.totalSteps} steps complete.`:"",
    "",
    "Review before handoff:",
    "Daily note: "+dailyNoteState(dailyNote),
    ...(dailyEvidence?.noteProvenance?["Note evidence: "+dailyEvidence.noteProvenance+"."]:[]),
    "Unfinished response drafts (all dates): "+review.formDrafts,
    "Reporting schedule: "+(()=>{const {revision,schedule}=careScheduleAt(profile,dailyNote?.date);return revision?"Version "+revision.version+"; effective "+revision.effectiveDate+"; zone "+(schedule.zone??"device-local (legacy)"):"Unversioned baseline; zone "+(schedule.zone??"device-local (legacy)");})(),
    "Care records for this calendar day, by source:",
    "Direct staff observations: "+counts.observed,
    "Member-reported information: "+counts["self-report"],
    "Other / unspecified: "+counts.other,
    "These counts are not verified clinical totals or completed responsibilities.",
    "Staff care review decisions recorded on this date: "+careReviews.dispositions,
    "Staff care addenda recorded on this date: "+careReviews.addenda,
    "Staff quantitative amendments recorded on this date: "+quantitativeAmendmentCount(profile,dailyNote?.date),
    "Review activity does not change original source counts.",
    "",
    ...descriptiveHandoffLines(profile,dailyNote?.date,descriptiveAsOf),
    ...(morning?["Morning handoff — prior night starting "+priorNight.date+" ("+priorNight.unit+"):",
      "Scheduled: "+morning.scheduled+"; directly observed: "+morning.observed+"; LOA entries: "+morning.loa+"; due LOA range: "+morningRange.loaRangeDue+"; not observed: "+morning.unobserved+"; due without entry or range: "+morningRange.actionableDue+"; upcoming: "+morning.upcoming+"."]:[]),
    ...(bedChecks?["Unit bed checks (night starting "+night.date+"; separate from calendar-day care records): "+night.unit,
      "Scheduled: "+bedChecks.scheduled+"; directly observed: "+bedChecks.observed+"; LOA: "+bedChecks.loa+"; not observed: "+bedChecks.unobserved+"; due/unrecorded: "+bedChecks.pending+"; upcoming: "+bedChecks.upcoming,
      "Reported LOA range: "+range.loaRangeDue+" due slots; "+range.loaRangeUpcoming+" future slots. Due without individual entry or range: "+range.actionableDue+".",
      "Suggested statuses are not observations. Latest entry per slot; corrections retain original history. Status reports do not establish direct observation."]:[]),
    "",
    "Latest Check-In:",
    latestCheckIn
      ? `${latestCheckIn.feeling || "Feeling not recorded"}; energy: ${latestCheckIn.energy || "not recorded"}; need: ${latestCheckIn.need || "not recorded"}.`
      : "No check-in recorded.",
    "",
    "Support / Choice Events:",
    `Selected-date support events: ${supportEvents?.length??0}; showing up to the last 8 in saved order.`,
    supportEvents?.length
      ? formatDailySupportEvents(supportEvents.slice(-8))
      : "No support events recorded.",
    "",
    "Active Goals:",
    activeGoals.length
      ? activeGoals.map((goal) => `- ${goal.title} (${goal.linkedActivityName || "no linked activity"})`).join("\n")
      : "No active goals configured.",
    "",
    "Regulation Plan Quick Notes:",
    `Triggers: ${regulationPlan?.triggers || "Not recorded"}`,
    `Calming strategies: ${regulationPlan?.calmingStrategies || "Not recorded"}`,
    `Staff response: ${regulationPlan?.staffResponse || "Not recorded"}`,
    "",
    "Daily Note:",
    "Prompt level: "+(dailyNote?.promptLevel||"Not recorded"),
    "Engagement: "+(dailyNote?.engagement||"Not recorded"),
    dailyNote?.observation?.trim() || "No daily observation recorded.",
    "Support strategies: "+(dailyNote?.supportStrategies?.trim()||"Not recorded"),
    "Next steps: "+(dailyNote?.nextSteps?.trim()||"Not recorded"),
  ].join("\n");
}
