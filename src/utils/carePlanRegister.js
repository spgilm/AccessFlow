/** Fictional external plan register. Review is client-entered attribution, not clinical approval. */
export const planCategories=Object.freeze({sleep:"Sleep",meal:"Food",drink:"Fluid intake",bowel:"Bowel movement","task-assistance":"Task assistance", "pain-discomfort":"Pain / discomfort", "seizure-event":"Seizure-event documentation", "swallowing-support":"Swallowing / meal support", "mobility-positioning":"Mobility / positioning", "hygiene":"Hygiene support", "skin-observation":"Skin observation"});
const validId=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
const validTime=v=>Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000;
function text(v,max,label){if(typeof v!=="string"||!v.trim()||v.trim().length>max)throw Error("Enter "+label);return v.trim();}
/** Validate a new append-only revision against earlier accepted revisions. */
function buildRevision(rows,input){
 const {id,planId,state,recordedAt}=input;
 if(!validId(id)||!validId(planId)||!validTime(recordedAt)||!["draft","reviewed","retired"].includes(state))throw Error("Invalid plan revision identity or time");
 // Find the latest saved revision for this plan; unrelated plans are untouched.
 const previous=rows.findLast(r=>r.planId===planId);
 if(rows.some(r=>r.id===id)||previous&&recordedAt<previous.recordedAt)throw Error("Duplicate or out-of-order plan revision");
 const revision=(previous?.revision??0)+1;
 if(input.revision!==undefined&&input.revision!==revision)throw Error("Invalid plan revision sequence");
 if(state==="draft"){
  const reference=text(input.reference,200,"an external reference (maximum 200 characters)");
  if(!Array.isArray(input.categories)||!input.categories.length||input.categories.some(k=>!Object.hasOwn(planCategories,k))||new Set(input.categories).size!==input.categories.length)throw Error("Choose applicable observation categories");
  if(!validTime(input.effectiveAt)||input.reviewDueAt!==undefined&&(!validTime(input.reviewDueAt)||input.reviewDueAt<input.effectiveAt))throw Error("Choose valid effective and review dates");
  return {id,planId,revision,state,reference,categories:[...input.categories],effectiveAt:input.effectiveAt,recordedAt,...(input.reviewDueAt===undefined?{}:{reviewDueAt:input.reviewDueAt})};
 }
 // A pending replacement draft must not prevent explicit retirement of an existing reviewed reference.
 const priorReviewed=rows.findLast(r=>r.planId===planId&&r.state!=="draft");
 if(!previous||state==="reviewed"&&previous.state!=="draft"||state==="retired"&&priorReviewed?.state!=="reviewed")throw Error("Review a draft or retire a reviewed revision explicitly");
 const source=state==="retired"?priorReviewed:previous;
 const reviewer=text(input.reviewer,80,"reviewer attribution (maximum 80 characters)");
 // Copy the previous reference exactly; retirement is effective when recorded.
 const {reference,categories,reviewDueAt}=source;
 return {id,planId,revision,state,reference,categories:[...categories],effectiveAt:state==="retired"?recordedAt:source.effectiveAt,recordedAt,reviewer,...(reviewDueAt===undefined?{}:{reviewDueAt})};
}
/** Normalize in append order. Invalid rows and conflicting identities cannot replace retained revisions. */
export function normalizeCarePlanRevisions(items){
 const rows=[];
 for(const raw of Array.isArray(items)?items:[]){
  try{
   const row=buildRevision(rows,raw);
   // Compare every canonical field; reviewed or retired imports cannot rewrite the draft snapshot.
   if(Object.keys(row).some(k=>JSON.stringify(row[k])!==JSON.stringify(raw[k])))continue;
   rows.push(row);
  }catch{/* Invalid history is reported by backup inspection. */}
 }
 return rows;
}
/** Append a revision; optional expectedRevision prevents stale review/retirement actions. */
export function appendCarePlanRevision(profile,input){
 const original=profile.carePlanRevisions;
 const rows=normalizeCarePlanRevisions(original);
 // A write must never discard invalid or noncanonical historical records.
 if(original!==undefined&&(!Array.isArray(original)||original.length!==rows.length||original.some((row,i)=>Object.keys(row).some(key=>JSON.stringify(row[key])!==JSON.stringify(rows[i][key])))))throw Error("Plan history needs review before adding a revision");
 const previous=rows.findLast(r=>r.planId===input.planId);
 if(input.expectedRevision!==undefined&&input.expectedRevision!==(previous?.revision??0))throw Error("Plan changed; review the latest revision");
 return {...profile,carePlanRevisions:[...rows,buildRevision(rows,input)]};
}
/** Return one latest recorded revision per plan at the requested cutoff, including drafts. */
export function latestCarePlanRevisions(items,asOf=Infinity){
 const latest=new Map();
 // Traverse accepted history in append order, excluding future-recorded rows.
 for(const row of normalizeCarePlanRevisions(items))if(row.recordedAt<=asOf)latest.set(row.planId,row);
 return [...latest.values()];
}
/** Select effective reviewed revisions as known at recording time; drafts do not replace reviewed plans. */
export function eligibleCarePlans(items,kind,occurredAt,recordedAt){
 if(!Object.hasOwn(planCategories,kind)||!validTime(occurredAt)||!validTime(recordedAt)||occurredAt>recordedAt)return [];
 const latest=new Map();
 // Later effective reviewed/retired entries supersede the prior reference for the same plan.
 for(const row of normalizeCarePlanRevisions(items)){
  if(row.state==="draft"||row.recordedAt>recordedAt||row.effectiveAt>occurredAt)continue;
  latest.set(row.planId,row);
 }
 return [...latest.values()].filter(row=>row.state==="reviewed"&&row.categories.includes(kind));
}
/** Snapshot the exact reviewed reference identity without claiming verified approval. */
export function carePlanLink(row){
 if(row?.state!=="reviewed")throw Error("Choose a reviewed plan revision");
 return validateCarePlanLink({id:row.id,planId:row.planId,revision:row.revision,reference:row.reference});
}
/** Validate a portable historical link without resolving or retargeting it. */
export function validateCarePlanLink(link){
 if(!link||!validId(link.id)||!validId(link.planId)||!Number.isSafeInteger(link.revision)||link.revision<1)throw Error("Invalid care-plan revision link");
 return {id:link.id,planId:link.planId,revision:link.revision,reference:text(link.reference,200,"a plan reference")};
}
/** Exact match to the original reviewed revision, never a name-based match. */
export function matchesCarePlanLink(row,link){
 return row?.state==="reviewed"&&row.id===link?.id&&row.planId===link.planId&&row.revision===link.revision&&row.reference===link.reference;
}
