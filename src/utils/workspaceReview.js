// Review indicators describe records present, not clinical adequacy or sign-off.
export function dailyNoteState(note) {
  const hasText = ["observation","supportStrategies","nextSteps"].some(
    key => typeof note?.[key] === "string" && note[key].trim().length > 0
  );
  const hasSelection = ["promptLevel","engagement"].some(
    key => typeof note?.[key] === "string" && note[key].trim() && note[key] !== "Not recorded"
  );
  return hasText || hasSelection ? "Started — review needed" : "Not started";
}
export function reviewCounts(profile, activities, note) {
  const scheduled = Array.isArray(activities) ? activities : [];
  const drafts = Array.isArray(profile?.formWorkspace?.drafts) ? profile.formWorkspace.drafts : [];
  return {
    remainingActivities: scheduled.filter(activity => !activity.completed).length,
    totalActivities: scheduled.length,
    noteState: dailyNoteState(note),
    formDrafts: drafts.length,
    designerDraft: Boolean(profile?.formWorkspace?.designerDraft)
  };
}
