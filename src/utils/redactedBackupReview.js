/** Strict allowlist projection. Never serialize member names, filenames, original payloads,
 * arbitrary diagnostic reasons, record identities, dates or review tokens.
 */
import {backupDiagnosticCategory,backupReviewSummary} from "./backupReviewSummary.js";
const categories=Object.freeze([
 "Historical handoff reviews","Care plan revisions","Published form versions","Submitted forms","Historical form schemas",
 "Care observations","Care review history","Care schedule revisions","Night charts","Bed-check entries","Measurements",
 "Measurement corrections","Event timers","Counters","Counter adjustments","Support and communication events",
 "Support observations","Member check-ins","Saved session notes","Daily documentation","Unfinished form drafts",
 "Form designer draft","Care plan links","Draft care plan links","Care schedule","Reusable bed-check preference",
 "Container presets","Schedule date"
]);
const safeCategory=value=>{
 if(typeof value!=="string")return "Other checked category";
 const category=backupDiagnosticCategory(value);
 return categories.includes(category)?category:"Other checked category";
};
const count=value=>Number.isSafeInteger(value)&&value>=0?value:0;
const counts=source=>({retained:count(source?.retained),omitted:count(source?.omitted),added:count(source?.added),conflicts:count(source?.conflicts),changed:count(source?.changed)});
/** Construct a new count-only object from known fields; no spread of untrusted source data. */
export function redactedBackupReview(preview){
 if(!preview)throw Error("Choose a backup review first");
 const groups=new Map();
 function row(category){
  const key=safeCategory(category);
  if(!groups.has(key))groups.set(key,{category:key,blockingDiagnostics:0,compatibilityNotices:0,replacement:counts()});
  return groups.get(key);
 }
 for(const item of preview.issues??[])row(item.category).blockingDiagnostics+=count(item.count);
 for(const item of preview.compatibility??[])row(item.category).compatibilityNotices++;
 function addReplacement(category,source){
  const target=row(category).replacement;
  for(const [key,value] of Object.entries(counts(source)))target[key]+=value;
 }
 for(const item of preview.historicalReplacement?.collections??[])addReplacement(item.category,item);
 if(preview.replacement)addReplacement("Historical handoff reviews",preview.replacement);
 if(preview.historicalReplacement?.editableDailyNotes)addReplacement("Daily documentation",preview.historicalReplacement.editableDailyNotes);
 const summary=backupReviewSummary(preview);
 return {format:"accessflow-redacted-integrity-review-v1",blockingDiagnostics:count(preview.excluded),
  omittedSavedRecords:count(summary.omitted),changedEditableDailyNotes:count(summary.changedDaily),
  previewStale:summary.stale,localRequiresAcknowledgement:summary.requiresAcknowledgement,
  status:summary.stale?"stale":summary.blocked?"blocked":summary.requiresAcknowledgement?"acknowledgement-required":"eligible-for-review",
  cloudEligible:summary.cloudEligible,categories:[...groups.values()],
  notice:"Count-only diagnostic review. Not a backup, restore authorization, clinical assessment or proof of record completeness. Nested records and diagnostics may be counted separately."};
}
/** Serialize all categories regardless of the on-screen filter; fixed filename is chosen by the caller. */
export function redactedBackupReviewText(preview){
 return JSON.stringify(redactedBackupReview(preview),null,2)+"\n";
}
