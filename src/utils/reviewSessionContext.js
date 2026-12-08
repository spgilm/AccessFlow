import {staffAdmissionMatches} from "./workspaceAdmission.js";
// Admission binds client session to a workspace membership. Portable metadata
// is not cryptographic or server-authenticated evidence of the review itself.
const id=v=>typeof v==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
export function normalizeReviewSessionContext(value){
 if(!value||!id(value.userId)||!id(value.organizationId)||!["admin","staff"].includes(value.role))return null;
 return {userId:value.userId,organizationId:value.organizationId,role:value.role,provenance:"client-recorded-session"};
}
export function reviewSessionContext(mode,session,membership){
 if(mode!=="workspace"||!staffAdmissionMatches(session,membership))return null;
 return normalizeReviewSessionContext({userId:session.user.id,organizationId:membership.organizationId,role:membership.role});
}
