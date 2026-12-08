// Client-side admission is a usability boundary, not a replacement for RLS.
export function validStaffMembership(userId,organization,membership){
  if(typeof userId!=="string"||!userId||!organization?.id||!organization.workspace_label||
    membership?.user_id!==userId||membership.organization_id!==organization.id||
    !["admin","staff"].includes(membership.role))return null;
  return {userId,organizationId:organization.id,workspaceLabel:organization.workspace_label,role:membership.role};
}
export function staffAdmissionMatches(session,membership){
  return Boolean(session?.user?.id&&membership?.userId===session.user.id&&membership.organizationId&&
    membership.workspaceLabel&&["admin","staff"].includes(membership.role));
}
// Discard workspace component state when admitted identity changes.
export function workspaceScope(membership){
  return membership?JSON.stringify([membership.organizationId,membership.userId]):null;
}
