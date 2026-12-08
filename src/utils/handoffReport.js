/**
 * Handoff report helpers.
 */
import { getCompletionStats } from "./documentationHelpers.js";
import {careReviewActivityCounts} from "./careReviewEvents.js";
import {normalizeBedCheckNights,nightSummary,nightRangeSummary} from "./unitBedChecks.js";
import {careTimeline} from "./careObservations.js";
import {careReviewCounts} from "./datedReview.js";
import {dailyNoteState,reviewCounts} from "./workspaceReview.js";

export function buildHandoffReport({
  profile,
  activities,
  scheduleRecorded=true,
  dailyNote,
  supportEvents,
  progressGoals,
  checkIns,
  regulationPlan,
}) {
  const stats = getCompletionStats(activities);
  const name = profile?.name ?? "Selected profile";
  const latestCheckIn = Array.isArray(checkIns) ? checkIns[checkIns.length - 1] : null;
  const counts=careReviewCounts(careTimeline(profile),dailyNote?.date,profile?.careSchedule);
  const careReviews=careReviewActivityCounts(profile,dailyNote?.date);
  const night=normalizeBedCheckNights(profile?.bedCheckNights).find(n=>n.date===dailyNote?.date);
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
    scheduleRecorded?`${stats.completedActivities}/${stats.totalActivities} activities complete.`:"No saved schedule for this date; undated legacy activities excluded.",
    scheduleRecorded?`${stats.completedSteps}/${stats.totalSteps} steps complete.`:"",
    "",
    "Review before handoff:",
    "Daily note: "+dailyNoteState(dailyNote),
    "Unfinished response drafts (all dates): "+review.formDrafts,
    "Care records for this calendar day, by source:",
    "Direct staff observations: "+counts.observed,
    "Member-reported information: "+counts["self-report"],
    "Other / unspecified: "+counts.other,
    "These counts are not verified clinical totals or completed responsibilities.",
    "Staff care review decisions recorded on this date: "+careReviews.dispositions,
    "Staff care addenda recorded on this date: "+careReviews.addenda,
    "Review activity does not change original source counts.",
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
    supportEvents?.length
      ? supportEvents
          .slice(-8)
          .map((event) => `- ${event.label}${event.activityLabel ? ` during ${event.activityLabel}` : ""}`)
          .join("\n")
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
    dailyNote?.observation?.trim() || "No daily observation recorded.",
    "Support strategies: "+(dailyNote?.supportStrategies?.trim()||"Not recorded"),
    "Next steps: "+(dailyNote?.nextSteps?.trim()||"Not recorded"),
  ].join("\n");
}
