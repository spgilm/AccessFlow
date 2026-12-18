/** Read-only daily note projection. One selected date drives the staff preview,
 * copied/downloaded narrative, activity details and one-row evidence receipt.
 * Exports describe current saved records, not immutable historical snapshots.
 */
import {recordedSchedule,recordsForDay} from "./datedReview.js";
import {getDailyNote,getCompletionStats,buildActivityBreakdown,buildDailyProgressNote,formatDailySupportEvents,recordingTimeUtc} from "./documentationHelpers.js";
import {buildActivityCsv} from "./exportHelpers.js";
import {rowsToCsv} from "./staffExportHelpers.js";

/** Preserve the activity CSV's existing columns and zero-row behavior. The
 * independent date receipt represents missing, empty and populated schedules. */
export function projectDailyDocumentation(profile,date) {
  const schedule=recordedSchedule(profile,date);
  const activities=schedule.activities;
  const events=recordsForDay(profile?.supportEvents,date);
  const savedNote=profile?.documentationByDate?.[date];
  const noteRecorded=Boolean(savedNote&&typeof savedNote==="object");
  const noteUpdatedAt=noteRecorded?recordingTimeUtc({createdAt:savedNote.updatedAt}):null;
  const dailyNote={...getDailyNote(profile,date),date,updatedAt:noteUpdatedAt};
  const noteProvenance=noteRecorded?"Saved daily note; last recorded update: "+(noteUpdatedAt??"not available"):"No saved daily note for this date";
  const stats=getCompletionStats(activities);
  const scheduleState=!schedule.recorded?"missing":activities.length?"recorded":"empty";
  const scheduleLabel={
    missing:"No saved schedule for this date; undated legacy activities excluded",
    empty:"Saved schedule contains no activities",
    recorded:"Saved schedule for this date",
  }[scheduleState];
  const supportText=formatDailySupportEvents(events);
  const text=buildDailyProgressNote(profile,activities,dailyNote,events,{stats,scheduleLabel,supportText,noteProvenance});
  const activityCsv=buildActivityCsv(profile,activities,dailyNote,{unavailablePercent:true});
  const evidenceCsv=rowsToCsv([
    ["date","profile","schedule_state","activities","completed_activities","activity_percent","steps","completed_steps","step_percent","support_events"],
    [date,profile?.name??"Selected profile",scheduleState,stats.totalActivities,stats.completedActivities,
      stats.totalActivities?stats.activityPercent:"",stats.totalSteps,stats.completedSteps,stats.totalSteps?stats.stepPercent:"",events.length],
  ]);
  const noteProvenanceCsv=rowsToCsv([["date","profile","note_recorded","last_recorded_update_utc"],[date,profile?.name??"Selected profile",noteRecorded?"yes":"no",noteUpdatedAt??""]]);
  const supportCsv=rowsToCsv([
    ["selected_date","recording_time_utc","type","label","activity"],
    ...events.map(event=>[date,recordingTimeUtc(event)??"",event.type??"",event.label||event.type||"Event",event.activityLabel??""]),
  ]);
  return {noteProvenanceCsv,noteProvenance,noteRecorded,noteUpdatedAt,supportCsv,date,schedule,events,dailyNote,stats,scheduleState,scheduleLabel,supportText,breakdown:buildActivityBreakdown(activities),text,activityCsv,evidenceCsv};
}
