import test from "node:test";
import assert from "node:assert/strict";
import {backupReviewSummary,canRestoreBackup,backupDiagnosticGroups} from "../src/utils/backupReviewSummary.js";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
test("combined local and cloud admission counts daily changes and nested history omissions exactly once",()=>{
 const preview={excluded:0,stale:false,replacement:{omitted:2},historicalReplacement:{omitted:3,editableDailyNotes:{omitted:4,changed:5}}};
 assert.deepEqual(backupReviewSummary(preview),{omitted:9,changedDaily:5,blocked:false,stale:false,requiresAcknowledgement:true,localEligible:true,cloudEligible:false});
 assert.equal(canRestoreBackup(preview),false);assert.equal(canRestoreBackup(preview,true),true);
 assert.equal(canRestoreBackup({...preview,excluded:1},true),false);
 assert.equal(canRestoreBackup({...preview,stale:true},true),false);
 assert.equal(canRestoreBackup(null,true),false);
 const clean={excluded:0,replacement:{omitted:0},historicalReplacement:{omitted:0,editableDailyNotes:{omitted:0,changed:0}}};
 assert.equal(backupReviewSummary(clean).cloudEligible,true);assert.equal(canRestoreBackup(clean),true);
});
test("category projection retains all diagnostics, combines replacement and source categories and never alters admission",()=>{
 const issue=(category,count)=>({member:"Fictional",category,count,reason:"Generic diagnostic"});
 const preview={excluded:6,issues:[issue("Measurements",2),issue("Measurements replacement",1),issue("Historical handoff replacement",3)],compatibility:[{member:"Fictional",category:"Night charts",reason:"Legacy flag"}],replacement:{retained:1,omitted:2,added:0,conflicts:1},historicalReplacement:{collections:[{category:"Measurements",retained:2,omitted:1,added:3,conflicts:1}],editableDailyNotes:{retained:1,omitted:0,changed:1,added:0}}};
 const before=JSON.stringify(preview),groups=backupDiagnosticGroups(preview);
 assert.deepEqual(groups.map(g=>g.category),["Measurements","Historical handoff reviews","Night charts","Daily documentation"]);
 assert.equal(groups[0].issueCount,3);assert.equal(groups[0].issues.length,2);
 assert.equal(groups[1].issueCount,3);assert.equal(groups[1].replacement.omitted,2);
 assert.equal(groups[2].compatibility.length,1);assert.equal(groups[3].replacement.changed,1);
 assert.equal(groups.reduce((n,g)=>n+g.issueCount,0),preview.excluded);
 assert.equal(canRestoreBackup(preview,true),false);assert.equal(JSON.stringify(preview),before);
});
test("saved support records and published schemas export without draft promotion, and editable note replacement uses shared admission",()=>{
 const version={id:"fictional-schema",version:1,title:"Original schema",questions:[{id:"q",label:"Note",type:"text",required:true}]};
 const date="2026-12-11",p={id:"p",name:"Demo",supportObservations:[{id:"s",whatHappened:"Original"}],checkIns:[{id:"c",feeling:"Unknown"}],sessionNotes:[{id:"n",focus:"Original session"}],formWorkspace:{templates:[version],drafts:[{id:"d",templateKey:"fictional-schema:1",updatedAt:1,answers:{q:"Unfinished"}}]},documentationByDate:{[date]:{date,observation:"Original note"}}};
 const next=JSON.parse(JSON.stringify(p));next.documentationByDate[date].observation="Edited";
 const preview=inspectBackupImport({profiles:[next],templates:[]},{currentProfiles:[p]});
 assert.equal(preview.excluded,0,JSON.stringify(preview.issues));
 assert.equal(backupReviewSummary(preview).changedDaily,1);assert.equal(canRestoreBackup(preview),false);assert.equal(canRestoreBackup(preview,true),true);
 const output=buildNormalizedWorkspaceExport({profiles:preview.imported.profiles});
 for(const key of ["supportObservations","checkIns","sessionNotes"])assert.deepEqual(output[key],p[key].map(row=>({...row,profileId:"p"})));
 assert.deepEqual(output.publishedFormVersions,[{...version,profileId:"p"}]);
 assert.equal(output.formSubmissions.length,0);assert.doesNotMatch(JSON.stringify(output),/Unfinished/);
});
