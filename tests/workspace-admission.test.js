import test from "node:test";
import assert from "node:assert/strict";
import {validStaffMembership,staffAdmissionMatches,workspaceScope} from "../src/utils/workspaceAdmission.js";
const org={id:"a",workspace_label:"fictional"},row={user_id:"user",organization_id:"a",role:"staff"};
test("admission requires the server membership user, organization and staff role",()=>{
 const membership=validStaffMembership("user",org,row);
 assert.equal(staffAdmissionMatches({user:{id:"user"}},membership),true);
 assert.equal(validStaffMembership("user",org,{...row,role:"member"}),null);
 assert.equal(validStaffMembership("user",org,{...row,organization_id:"b"}),null);
 assert.equal(validStaffMembership("other",org,row),null);
 assert.equal(staffAdmissionMatches({user:{id:"other"}},membership),false);
 assert.equal(staffAdmissionMatches(null,membership),false);
});
test("workspace component identity is scoped to organization and user",()=>{
 const membership=validStaffMembership("user",org,row);
 assert.notEqual(workspaceScope(membership),workspaceScope({...membership,userId:"other"}));
 assert.notEqual(workspaceScope(membership),workspaceScope({...membership,organizationId:"b"}));
 assert.equal(workspaceScope(null),null);
});
