/** Optional descriptive observation metadata, separate from immutable question/answer schema. */
import {planCategories,validateCarePlanLink,eligibleCarePlans,matchesCarePlanLink} from "./carePlanRegister.js";
export const formObservationSources=Object.freeze({observed:"Staff directly observed",reported:"Staff recorded member report",other:"Staff recorded other source",unspecified:"Source unspecified"});
const validTime=v=>Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000;
/** Resolve built-in or explicitly published category; unconfigured legacy versions remain selectable. */
export function fixedFormCategory(template){
 return template?.id==="meal-observation"?"meal":template?.id==="bowel-observation"?"bowel":Object.hasOwn(planCategories,template?.observationCategory)?template.observationCategory:null;
}
/** Validate portable metadata without resolving historical links or inventing provenance. */
export function validateFormObservation(template,input,recordedAt){
 if(input===undefined)return undefined;
 if(!input||!Object.hasOwn(planCategories,input.kind)||!Object.hasOwn(formObservationSources,input.source)||!validTime(input.occurredAt)||!validTime(recordedAt)||input.occurredAt>recordedAt)throw Error("Choose a valid observation category, source and occurrence time");
 const fixed=fixedFormCategory(template);
 if(fixed&&fixed!==input.kind)throw Error("Observation category must match this published form version");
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

/** Empty editor state; explicit clearing retains an empty context on the draft. */
export const emptyObservationContext=()=>({enabled:false,kind:"",source:"",when:"",reference:"",planId:""});
/** Validate incomplete draft inputs without inferring occurrence, source or link eligibility. */
export function normalizeObservationDraft(template,entry){
 if(!entry||typeof entry!=="object"||Array.isArray(entry)||typeof entry.enabled!=="boolean")throw Error("Invalid observation draft");
 if(!entry.enabled)return emptyObservationContext();
 const {kind,source,when,reference,planId,occurredAt,planLink}=entry;
 if(typeof kind!=="string"||kind!==""&&!Object.hasOwn(planCategories,kind)||fixedFormCategory(template)&&kind!==""&&kind!==fixedFormCategory(template)||typeof source!=="string"||source!==""&&!Object.hasOwn(formObservationSources,source)||typeof when!=="string"||when!==""&&!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(when)||typeof reference!=="string"||reference.length>200||typeof planId!=="string")throw Error("Invalid observation draft fields");
 if(when? !validTime(occurredAt):occurredAt!==undefined)throw Error("Invalid saved occurrence instant");
 const link=planLink===undefined?undefined:validateCarePlanLink(planLink);
 if(planId?(link?.id!==planId):link!==undefined)throw Error("Invalid saved plan selection");
 return {enabled:true,kind,source,when,reference,planId,...(when?{occurredAt}:{}),...(link?{planLink:link}:{})};
}
/** Finalize saved context at actual recording time; never reparse the saved local time or retarget a link. */
export function buildObservationContext(template,entry,revisions,recordedAt){
 const draft=normalizeObservationDraft(template,entry);
 if(!draft.enabled)return undefined;
 const context=validateFormObservation(template,{kind:fixedFormCategory(template)??draft.kind,source:draft.source,occurredAt:draft.occurredAt??recordedAt,planReference:draft.reference,...(draft.planLink?{planLink:draft.planLink}:{})},recordedAt);
 assertFormObservationEligibility({carePlanRevisions:revisions},context,recordedAt);
 return context;
}

/** Filter already cutoff-qualified descriptive submissions without altering schemas, answers or provenance. */
export function filterDescriptiveForms(rows,{kind="all",source="all",plan="all"}={}){
 // Retain original listing order. Source categories are exact, never inferred from account roles.
 return (rows??[]).filter(row=>(kind==="all"||row.observation?.kind===kind)&&(source==="all"||row.observation?.source===source)&&(plan==="all"||(plan==="unlinked"?!row.observation?.planLink:descriptivePlanKey(row.observation?.planLink)===plan)));
}
/** Count descriptive submissions by explicit source, not clinical events or findings. */
export function descriptiveSourceCounts(rows){
 const counts=Object.fromEntries(Object.keys(formObservationSources).map(key=>[key,0]));
 // Count one row per retained submission; uncertainty/decline remain original answers.
 for(const row of rows??[])if(Object.hasOwn(counts,row.observation?.source))counts[row.observation.source]++;
 return counts;
}

/** Exact saved plan snapshot key; no lookup by label or current eligibility. */
export function descriptivePlanKey(link){
 return link?"revision:"+JSON.stringify([link.id,link.planId,link.revision,link.reference]):null;
}
/** Collect exact revision choices from historical rows, including orphaned links. */
export function descriptivePlanOptions(rows){
 const options=new Map();
 // Traverse retained submissions in order; identical snapshot identities share one option.
 for(const row of rows??[]){
  const link=row.observation?.planLink,key=descriptivePlanKey(link);
  if(key&&!options.has(key))options.set(key,{key,link});
 }
 return [...options.values()];
}
