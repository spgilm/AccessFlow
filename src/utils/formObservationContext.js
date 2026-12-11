/** Optional descriptive observation metadata, separate from immutable question/answer schema. */
import {planCategories,validateCarePlanLink,eligibleCarePlans,matchesCarePlanLink} from "./carePlanRegister.js";
export const formObservationSources=Object.freeze({observed:"Staff directly observed",reported:"Staff recorded member report",other:"Staff recorded other source",unspecified:"Source unspecified"});
const validTime=v=>Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000;
/** Built-in meal/bowel forms have a fixed descriptive category; other forms require explicit selection. */
export function fixedFormCategory(template){
 return template?.id==="meal-observation"?"meal":template?.id==="bowel-observation"?"bowel":null;
}
/** Validate portable metadata without resolving historical links or inventing provenance. */
export function validateFormObservation(template,input,recordedAt){
 if(input===undefined)return undefined;
 if(!input||!Object.hasOwn(planCategories,input.kind)||!Object.hasOwn(formObservationSources,input.source)||!validTime(input.occurredAt)||!validTime(recordedAt)||input.occurredAt>recordedAt)throw Error("Choose a valid observation category, source and occurrence time");
 const fixed=fixedFormCategory(template);
 if(fixed&&fixed!==input.kind)throw Error("Observation category must match this built-in form");
 const row={kind:input.kind,source:input.source,occurredAt:input.occurredAt};
 if(input.planReference!==undefined){
  if(typeof input.planReference!=="string"||input.planReference.length>200)throw Error("Keep the external reference within 200 characters");
  if(input.planReference.trim())row.planReference=input.planReference;
 }
 if(input.planLink!==undefined)row.planLink=validateCarePlanLink(input.planLink);
 return row;
}
/** New links must match exact eligible profile-local reviewed revisions at event and recording time. */
export function assertFormObservationEligibility(profile,context,recordedAt){
 if(context?.planLink&&!eligibleCarePlans(profile.carePlanRevisions,context.kind,context.occurredAt,recordedAt).some(row=>matchesCarePlanLink(row,context.planLink)))throw Error("Plan revision is no longer eligible; choose another or clear the link");
}
/** Return descriptive forms through recording cutoff; no inferred clinical totals. */
export function descriptiveFormObservations(submissions,asOf){
 const rows=[];
 // Visit saved submissions in retained order; legacy forms have no explicit context.
 for(const item of submissions??[]){
  if(!item?.observation||item.recordedAt>asOf)continue;
  try{
   const context=validateFormObservation(item.template,item.observation,item.recordedAt);
   rows.push({...item,occurredAt:context.occurredAt,observation:context});
  }catch{/* Invalid metadata cannot become a descriptive report. */}
 }
 return rows;
}
