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
