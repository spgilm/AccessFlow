/** Portable client-recorded provenance, not server-authenticated evidence or a signature. */
import {staffAdmissionMatches} from "./workspaceAdmission.js";
// Admission binds client session to a workspace membership. Portable metadata
// is not cryptographic or server-authenticated evidence of the review itself.
const id=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
/** Validate identifiers and role; return canonical provenance or null. */
export function normalizeReviewSessionContext(value){
 if(!value||!id(value.userId)||!id(value.organizationId)||!["admin","staff"].includes(value.role))return null;
 return {userId:value.userId,organizationId:value.organizationId,role:value.role,provenance:"client-recorded-session"};
}
/** Attach provenance only for matching workspace admission; demo returns null. */
export function reviewSessionContext(mode,session,membership){
 if(mode!=="workspace"||!staffAdmissionMatches(session,membership))return null;
 return normalizeReviewSessionContext({userId:session.user.id,organizationId:membership.organizationId,role:membership.role});
}
