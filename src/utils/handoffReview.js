/** Explicit local review of an exact staff report; never approval, completion or clinical sign-off. */
import {normalizeReviewSessionContext} from "./reviewSessionContext.js";
const validDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
/** Capture original report text and explicit client attribution only on a review action. */
export function captureHandoffReview({profileId,date,report,reviewer,recordedAt,sessionContext}){
 if(typeof profileId!=="string"||!profileId||!validDate(date)||typeof report!=="string"||!report.trim()||typeof reviewer!=="string"||!reviewer.trim()||reviewer.trim().length>80||!Number.isSafeInteger(recordedAt)||recordedAt<0||recordedAt>8640000000000000)throw Error("Choose a member, valid date and reviewer attribution");
 const context=normalizeReviewSessionContext(sessionContext);
 return {profileId,date,report,reviewer:reviewer.trim(),recordedAt,...(context?{sessionContext:context}:{})};
}
/** Compare exact member, date, report and admitted client account context; changed content requires new review. */
export function handoffReviewMatches(review,{profileId,date,report,sessionContext}){
 return Boolean(review&&review.profileId===profileId&&review.date===date&&review.report===report&&JSON.stringify(review.sessionContext??null)===JSON.stringify(normalizeReviewSessionContext(sessionContext)));
}
/** Export only the captured snapshot, never substitute current report content. */
export function reviewedHandoffText(review){
 return ["AccessFlow — fictional staff handoff review copy","Reviewer attribution: "+review.reviewer,"Review recorded: "+new Date(review.recordedAt).toISOString(),"Client-entered review of this text only; not authenticated sign-off, clinical approval or completion.",...(review.sessionContext?["Client-recorded "+review.sessionContext.role+" account "+review.sessionContext.userId+"; not server-verified."]:[]),"","Original reviewed report:",review.report].join("\n");
}

const validId=value=>typeof value==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(value);
const validTime=value=>Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
/** Validate portable immutable history. The review preparation and explicit save times are distinct. */
function storedReview(profileId,input){
 if(!validId(input?.id)||input.profileId!==profileId||!validTime(input.reviewedAt)||!validTime(input.recordedAt)||input.reviewedAt>input.recordedAt)throw Error("Invalid historical handoff review identity or time");
 const captured=captureHandoffReview({...input,recordedAt:input.reviewedAt});
 const row={id:input.id,...captured,reviewedAt:input.reviewedAt,recordedAt:input.recordedAt};
 if(input.sessionContext!==undefined&&!row.sessionContext)throw Error("Invalid client session attribution");
 if(!validId(profileId))throw Error("Invalid historical member identity");
 return row;
}
/** Retain first valid original row per identity in nondecreasing save-time order; backup inspection reports exclusions. */
export function normalizeHandoffReviews(profile){
 const rows=[],seen=new Set();
 // Traverse original append order; never combine same-date reviews or substitute their text.
 for(const raw of Array.isArray(profile?.handoffReviews)?profile.handoffReviews:[]){
  try{
   const row=storedReview(profile.id,raw);
   if(seen.has(row.id)||rows.length&&row.recordedAt<rows.at(-1).recordedAt)continue;
   rows.push(row);seen.add(row.id);
  }catch{/* Invalid rows are reported by backup inspection. */}
 }
 return rows;
}
/** Append an explicit immutable review. Exact replay is idempotent, conflicting identities are rejected. */
export function appendHandoffReview(profile,input){
 const rows=normalizeHandoffReviews(profile),original=profile.handoffReviews;
 // Do not silently discard or rewrite existing history when appending.
 if(original!==undefined&&(!Array.isArray(original)||original.length!==rows.length||original.some((row,i)=>Object.keys(row).length!==Object.keys(rows[i]).length||Object.keys(row).some(k=>JSON.stringify(row[k])!==JSON.stringify(rows[i][k])))))throw Error("Review historical handoff records before appending");
 const row=storedReview(profile.id,input),prior=rows.find(r=>r.id===row.id);
 if(prior){
  if(JSON.stringify(prior)===JSON.stringify(row))return profile;
  throw Error("Conflicting historical handoff review identity");
 }
 if(rows.length&&row.recordedAt<rows.at(-1).recordedAt)throw Error("Review recording time precedes retained history");
 return {...profile,handoffReviews:[...rows,row]};
}
/** Select only saved reviews of the specified event day through an explicit recording cutoff. */
export function historicalHandoffReviews(profile,date,asOf){
 if(!validDate(date)||!validTime(asOf))return [];
 return normalizeHandoffReviews(profile).filter(row=>row.date===date&&row.recordedAt<=asOf);
}
/** Export a saved immutable snapshot with both review and save times. */
export function historicalHandoffText(row){
 return ["Historical handoff review ID: "+row.id,"Handoff date: "+row.date,"Saved: "+new Date(row.recordedAt).toISOString(),reviewedHandoffText({...row,recordedAt:row.reviewedAt})].join("\n");
}
