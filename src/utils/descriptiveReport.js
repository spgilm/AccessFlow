/** Shared read-only answer projection and staff-only fictional handoff lines. */
import {visibleQuestions,publishedSchemaStatus} from "./conditionalForms.js";
import {units} from "./measurement.js";
import {planCategories,normalizeCarePlanRevisions,matchesCarePlanLink} from "./carePlanRegister.js";
import {formObservationSources,descriptiveFormObservations} from "./formObservationContext.js";
import {careScheduleAt,recordsInWindow} from "./careSchedule.js";
import {normalizeReviewSessionContext} from "./reviewSessionContext.js";
/** Resolve original applicable answers in schema order; preserve labels and original units. */
export function retainedFormAnswers(submission){
 const answers=submission.answers;
 return visibleQuestions(submission.template,answers).filter(({question:q})=>Object.hasOwn(answers,q.id)).map(({question:q})=>{
  const v=answers[q.id];
  const value=q.type==="quantity"?v.originalValue+" "+units[v.originalUnit].label:q.type==="choice"?q.options.find(o=>o.value===v)?.label:String(v);
  return {id:q.id,label:q.label,value};
 });
}
/** Render descriptive staff handoff for a calendar day and explicit recording cutoff; never compute clinical event totals. */
export function descriptiveHandoffLines(profile,date,asOf){
 if(!date||!Number.isSafeInteger(asOf)||asOf<0||asOf>8640000000000000)return [];
 let rows,schedule;
 try{schedule=careScheduleAt(profile,date,asOf).schedule;rows=recordsInWindow(descriptiveFormObservations(profile?.formSubmissions,asOf),date,"day","occurredAt",schedule);}catch{return [];}
 const plans=normalizeCarePlanRevisions(profile?.carePlanRevisions).filter(row=>row.recordedAt<=asOf);
 const lines=["Descriptive form submissions for this calendar day (separate from care totals):","Occurrence day: "+date+"; event time zone: "+(schedule.zone??"device-local (legacy)"),"Recorded through: "+new Date(asOf).toISOString()+" UTC cutoff","Counts are submitted forms, not confirmed findings or events. Fictional staff documentation only."];
 // Group by exact declared source; retain submission order within each group.
 for(const [source,label] of Object.entries(formObservationSources)){
  const group=rows.filter(row=>row.observation.source===source);
  lines.push(label+": "+group.length+" submitted forms");
  for(const row of group){
   const o=row.observation;
   lines.push("- "+row.template.title+" (v"+row.templateVersion+") — "+planCategories[o.kind],"  Occurred: "+new Date(o.occurredAt).toISOString()+"; recorded: "+new Date(row.recordedAt).toISOString());
   const schema=publishedSchemaStatus(row.template,profile?.formWorkspace?.templates??[]);
   if(schema!=="published")lines.push("  "+(schema==="historical"?"Historical schema retained; matching publication unavailable.":"Schema conflicts with retained publication."));
   const session=normalizeReviewSessionContext(row.sessionContext);
   if(session)lines.push("  "+session.role+" account "+session.userId+" · client-recorded session context; not server-verified");
   if(o.planReference)lines.push("  Original external reference: "+o.planReference);
   if(o.planLink)lines.push("  Linked reference: "+o.planLink.reference+" · revision "+o.planLink.revision+" · plan "+o.planLink.planId+" · revision ID "+o.planLink.id+" · client-entered review"+(plans.some(p=>matchesCarePlanLink(p,o.planLink))?"":" · Original linked revision unavailable or conflicting"));
   else lines.push("  No linked revision.");
   // Retain original answer labels and values; no clinical interpretation.
   for(const answer of retainedFormAnswers(row))lines.push("  "+answer.label+": "+answer.value);
  }
 }
 return lines;
}
