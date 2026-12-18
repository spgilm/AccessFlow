/** Daily note and activity completion projections. Dates default to local calendar; generated summaries are not independent-performance assessments. */

/** Return local calendar date as YYYY-MM-DD. */
export function getTodayDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/** Create empty note for requested date. */
export function createBlankDailyNote(date = getTodayDateKey()) {
  return {
    date,
    promptLevel: "Not recorded",
    engagement: "Not recorded",
    observation: "",
    supportStrategies: "",
    nextSteps: "",
    updatedAt: new Date().toISOString(),
  };
}

/** Resolve selected date's note or blank default. */
export function getDailyNote(profile, date) {
  return (
    profile?.documentationByDate?.[date] ?? createBlankDailyNote(date)
  );
}

/** Derive completion counts from supplied activities. */
export function getCompletionStats(activities) {
  const totalActivities = activities.length;
  const completedActivities = activities.filter((activity) => activity.completed).length;
  const totalSteps = activities.reduce(
    (count, activity) => count + activity.steps.length,
    0
  );
  const completedSteps = activities.reduce(
    (count, activity) =>
      count + activity.steps.filter((step) => step.completed).length,
    0
  );

  return {
    totalActivities,
    completedActivities,
    totalSteps,
    completedSteps,
    activityPercent:
      totalActivities === 0 ? 0 : Math.round((completedActivities / totalActivities) * 100),
    stepPercent: totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100),
  };
}

/** Produce display/report breakdown from supplied states. */
export function buildActivityBreakdown(activities) {
  if (activities.length === 0) {
    return "No scheduled activities were recorded.";
  }

  return activities
    .map((activity) => {
      const completeSteps = activity.steps.filter((step) => step.completed).length;
      const totalSteps = activity.steps.length;
      const status = activity.completed ? "complete" : "in progress/not complete";

      const promptSummary = activity.steps
        .filter((step) => step.promptLevel)
        .map((step) => `${step.label}: ${step.promptLevel}`)
        .join("; ");
      const timerSummary = activity.timerMinutes ? ` Timer: ${activity.timerMinutes} min.` : "";

      return `- ${activity.label}: ${status}; ${completeSteps}/${totalSteps} steps complete.${timerSummary}${promptSummary ? ` Support: ${promptSummary}.` : ""}`;
    })
    .join("\n");
}

/** Format recording time as UTC without inventing an occurrence timestamp. */
export function recordingTimeUtc(event) {
  const raw=typeof event?.createdAt==="string"?Date.parse(event.createdAt):event?.createdAt;
  return Number.isFinite(raw)&&Number.isFinite(new Date(raw).getTime())?new Date(raw).toISOString():null;
}
/** Label recording time explicitly; do not invent an occurrence time. */
export function formatDailySupportEvents(events) {
  if(!events.length)return "No support or choice events recorded.";
  return events.map(event=>`- Recording time: ${recordingTimeUtc(event)??"not available"}: ${event.label||event.type||"Event"}${event.activityLabel ? ` during ${event.activityLabel}` : ""}`).join("\n");
}

/** Generate narrative from supplied notes, activities and support events.
 * Optional evidence explicitly distinguishes a missing saved schedule from an empty one. */
export function buildDailyProgressNote(profile, activities, dailyNote, supportEvents = [], evidence = null) {
  const stats = evidence?.stats??getCompletionStats(activities);
  const profileName = profile?.name ?? "Selected profile";

  return [
    `AccessFlow Daily Progress Note`,
    `Date: ${dailyNote.date}`,
    `Student/Client: ${profileName}`,
    ...(evidence?[`Schedule evidence: ${evidence.scheduleLabel}.`, "Current saved records; checklist marks do not confirm independent performance. Recording times, when available, are UTC."]:[]),
    ...(evidence?.noteProvenance?[`Note evidence: ${evidence.noteProvenance}.`]:[]),
    ``,
    `Completion Summary:`,
    `${stats.completedActivities}/${stats.totalActivities} activities complete (${stats.totalActivities===0&&evidence?"no recorded activities":stats.activityPercent+"%"}).`,
    `${stats.completedSteps}/${stats.totalSteps} task-analysis steps complete (${stats.totalSteps===0&&evidence?"no recorded steps":stats.stepPercent+"%"}).`,
    ``,
    `Activity Breakdown:`,
    buildActivityBreakdown(activities),
    ``,
    `Prompt Level Used: ${dailyNote.promptLevel || "Not recorded"}`,
    `Engagement/Participation: ${dailyNote.engagement || "Not recorded"}`,
    ``,
    `Student Support / Choice Events:`,
    evidence?.supportText??formatDailySupportEvents(supportEvents),
    ``,
    `Staff Observation:`,
    dailyNote.observation?.trim() || "No observation recorded.",
    ``,
    `Support Strategies Used:`,
    dailyNote.supportStrategies?.trim() || "No support strategies recorded.",
    ``,
    `Next Steps / Follow-Up:`,
    dailyNote.nextSteps?.trim() || "No next steps recorded.",
  ].join("\n");
}
