/** One read-only consequence policy for preview, local admission and cloud admission. */
export function backupReviewSummary(preview){
 const handoff=preview?.replacement,history=preview?.historicalReplacement,daily=history?.editableDailyNotes;
 const omitted=(handoff?.omitted??0)+(history?.omitted??0)+(daily?.omitted??0);
 const changedDaily=daily?.changed??0,blocked=Boolean(preview?.excluded),stale=Boolean(preview?.stale);
 return {omitted,changedDaily,blocked,stale,requiresAcknowledgement:omitted+changedDaily>0,
  localEligible:Boolean(preview&&!blocked&&!stale),cloudEligible:Boolean(preview&&!blocked&&!stale&&!omitted&&!changedDaily)};
}
/** Local consent is meaningful only for the current preview; callers guard its token and scope. */
export function canRestoreBackup(preview,acknowledged=false){
 const summary=backupReviewSummary(preview);
 return summary.localEligible&&(!summary.requiresAcknowledgement||acknowledged===true);
}
/** Group source-validation and replacement diagnostics under the same known collection label.
 * Do not include original records, answer text, IDs or schema payloads in the projection.
 */
export function backupDiagnosticCategory(category){
 if(category==="Historical handoff replacement")return "Historical handoff reviews";
 return category.endsWith(" replacement")?category.slice(0,-" replacement".length):category;
}
/** Preserve first-seen category order and all original diagnostics; counts are issue counts, not unique records. */
export function backupDiagnosticGroups(preview){
 const groups=new Map();
 function group(category){
  if(!groups.has(category))groups.set(category,{category,issues:[],compatibility:[],issueCount:0,replacement:null});
  return groups.get(category);
 }
 for(const item of preview?.issues??[]){
  const row=group(backupDiagnosticCategory(item.category));
  row.issues.push(item);row.issueCount+=item.count;
 }
 for(const item of preview?.compatibility??[])group(backupDiagnosticCategory(item.category)).compatibility.push(item);
 for(const row of preview?.historicalReplacement?.collections??[])group(row.category).replacement=row;
 const handoff=preview?.replacement;
 if(handoff&&(handoff.retained||handoff.omitted||handoff.added||handoff.conflicts))group("Historical handoff reviews").replacement={category:"Historical handoff reviews",...handoff};
 const daily=preview?.historicalReplacement?.editableDailyNotes;
 if(daily&&(daily.retained||daily.omitted||daily.added||daily.changed))group("Daily documentation").replacement={category:"Daily documentation",...daily};
 return [...groups.values()];
}
