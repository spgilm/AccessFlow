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

/** Describe normalized unfinished response drafts without interpreting missing answers as findings. */
export function unfinishedDraftSummary(workspace){
 const drafts=Array.isArray(workspace?.drafts)?workspace.drafts:[];
 const summary={total:drafts.length,withAnswers:0,withContext:0,contextOnly:0,empty:0};
 // Count original draft records once; enabled context may be incomplete.
 for(const draft of drafts){
  const answers=Object.keys(draft.answers??{}).length>0,context=draft.observationDraft?.enabled===true;
  if(answers)summary.withAnswers++;
  if(context)summary.withContext++;
  if(context&&!answers)summary.contextOnly++;
  if(!context&&!answers)summary.empty++;
 }
 return summary;
}
