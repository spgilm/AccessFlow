/**
 * Staff export helpers.
 *
 * Builds CSV/text payloads used by Staff Mode export actions.
 */
import {recordDateKey} from "./datedReview.js";
import { getTodayDateKey,recordingTimeUtc } from "./documentationHelpers.js";

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export function rowsToCsv(rows) {
  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

export function buildGoalCsv(progressGoals = []) {
  return rowsToCsv([
    ["Goal", "Linked Activity", "Target Days", "Target Percent", "Active"],
    ...progressGoals.map((goal) => [
      goal.title,
      goal.linkedActivityName,
      goal.targetDays,
      goal.targetPercent,
      goal.isActive !== false ? "yes" : "no",
    ]),
  ]);
}

export function buildSupportEventCsv(supportEvents = []) {
  return rowsToCsv([
    ["Date", "Time", "Type", "Label", "Activity"],
    ...supportEvents.map((event) => [
      event.date ?? "",
      event.createdAt ? new Date(event.createdAt).toLocaleTimeString() : "",
      event.type ?? "",
      event.label ?? "",
      event.activityLabel ?? "",
    ]),
  ]);
}

export function buildPromptLevelCsv(weekDateKeys, selectedProfile, getScheduleForDate) {
  const rows = [["Date", "Activity", "Step", "Prompt Level"]];

  weekDateKeys.forEach((dateKey) => {
    const dateActivities = getScheduleForDate(selectedProfile, dateKey);
    dateActivities.forEach((activity) => {
      activity.steps?.forEach((step) => {
        if (step.promptLevel) {
          rows.push([dateKey, activity.label, step.label, step.promptLevel]);
        }
      });
    });
  });

  return rowsToCsv(rows);
}

/** Export exactly the recorded prompt rows represented by the weekly summary. */
export function buildWeeklyPromptLevelCsv(summary) {
  return buildPromptLevelCsv(summary.includedDateKeys, null, (_profile, date) => summary.activitiesByDate[date]);
}

/** Included day rows reconcile weekly and daily evidence without using editable fallback. */
export function buildWeeklyDailyEvidenceCsv(summary){
  const counts=new Map();
  for(const event of summary.supportEvents){
    const key=recordDateKey(event);counts.set(key,(counts.get(key)??0)+1);
  }
  return rowsToCsv([
    ["date","schedule_state","activities","completed_activities","activity_percent","steps","completed_steps","step_percent","support_events"],
    ...summary.dailyStats.filter(day=>day.included).map(day=>{
      const s=day.stats;
      return [day.dateKey,!day.recorded?"missing":s.totalActivities?"recorded":"empty",
        s.totalActivities,s.completedActivities,s.totalActivities?s.activityPercent:"",
        s.totalSteps,s.completedSteps,s.totalSteps?s.stepPercent:"",counts.get(day.dateKey)??0];
    }),
  ]);
}
/** Exact included support rows in saved order; explicit calendar scope and UTC recording time. */
export function buildWeeklySupportEventCsv(summary){
  return rowsToCsv([
    ["selected_date","recording_time_utc","type","label","activity"],
    ...summary.supportEvents.map(event=>[recordDateKey(event),recordingTimeUtc(event)??"",event.type??"",event.label||event.type||"Event",event.activityLabel??""]),
  ]);
}

export function buildSingleProfileExportPayload(selectedProfile) {
  return {
    schemaVersion: 20,
    exportedAt: new Date().toISOString(),
    profile: selectedProfile,
  };
}

export function buildSingleProfileFilename(profileName, buildSafeFilename) {
  return `${getTodayDateKey()}-${buildSafeFilename(profileName ?? "profile")}-profile.json`;
}
