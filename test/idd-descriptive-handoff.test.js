import test from "node:test";
import assert from "node:assert/strict";
import {createSubmission} from "../src/utils/conditionalForms.js";
import {descriptiveFormObservations,filterDescriptiveForms,descriptivePlanOptions,descriptivePlanKey} from "../src/utils/formObservationContext.js";
import {retainedFormAnswers,descriptiveHandoffLines} from "../src/utils/descriptiveReport.js";
import {buildHandoffReport} from "../src/utils/handoffReport.js";
import {defaultCareSchedule} from "../src/utils/careSchedule.js";
import {appendCarePlanRevision,carePlanLink} from "../src/utils/carePlanRegister.js";
const t={id:"fictional-handoff",version:1,title:"Fictional support",questions:[{id:"status",label:"Information available",type:"choice",required:true,options:[{value:"unknown",label:"Unknown / not established"},{value:"declined",label:"Member declined to share"}]},{id:"note",label:"Original detail",type:"text"}]};
const link={id:"r1",planId:"p1",revision:2,reference:"Same label"};
const another={...link,id:"r2",revision:4};
const orphan={...link,id:"orphan",planId:"other"};
const at=new Date(2026,11,11,10).getTime();
const row=(id,source,planLink,recordedAt=at+100,occurredAt=at)=>createSubmission(t,{status:id==="declined"?"declined":"unknown",note:"Original words"},{id,recordedAt,observation:{kind:"skin-observation",source,occurredAt,planReference:"Original external text",...(planLink?{planLink}:{})}});
test("exact historical revision filters distinguish same labels, orphan links and unlinked submissions",()=>{
 const rows=descriptiveFormObservations([row("a","reported",link),row("b","observed",another),row("c","reported",orphan),row("d","other",null),row("e","observed",link)],at+200);
 assert.equal(descriptivePlanOptions(rows).length,3);
 assert.deepEqual(filterDescriptiveForms(rows,{plan:descriptivePlanKey(link),source:"reported"}).map(r=>r.id),["a"]);
 assert.deepEqual(filterDescriptiveForms(rows,{plan:descriptivePlanKey(another)}).map(r=>r.id),["b"]);
 assert.deepEqual(filterDescriptiveForms(rows,{plan:descriptivePlanKey(orphan)}).map(r=>r.id),["c"]);
 assert.deepEqual(filterDescriptiveForms(rows,{plan:"unlinked"}).map(r=>r.id),["d"]);
 assert.equal(filterDescriptiveForms(rows,{plan:descriptivePlanKey({...link,reference:"Changed"})}).length,0);
});
test("shared retained answer projection preserves uncertainty, original text and quantity units",()=>{
 const q={...t,questions:[...t.questions,{id:"quantity",label:"Recorded amount",type:"quantity",units:["mL","us_fl_oz"]}]};
 const s=createSubmission(q,{status:"declined",note:"Original words",quantity:{value:"2",unit:"us_fl_oz"}},{id:"answer",recordedAt:at});
 assert.deepEqual(retainedFormAnswers(s).slice(0,2),[{id:"status",label:"Information available",value:"Member declined to share"},{id:"note",label:"Original detail",value:"Original words"}]);
 assert.match(retainedFormAnswers(s)[2].value,/^2 /);
 assert.equal(s.answers.quantity.originalUnit,"us_fl_oz");
});
test("staff handoff uses event day and recording cutoff, separates explicit sources and retains orphan warnings",()=>{
 let p=appendCarePlanRevision({id:"member",name:"Demo",formWorkspace:{templates:[t]}},{id:"draft",planId:"p1",state:"draft",reference:"Same label",categories:["skin-observation"],effectiveAt:at-1000,recordedAt:at-900});
 p=appendCarePlanRevision(p,{id:"r1",planId:"p1",state:"reviewed",reviewer:"Demo",recordedAt:at-800});
 p={...p,formSubmissions:[row("declined","reported",carePlanLink(p.carePlanRevisions[1])),row("orphan","observed",orphan),row("future","other",null,at+500),row("yesterday","other",null,at+100,at-86400000)]};
 const before=JSON.stringify(p),lines=descriptiveHandoffLines(p,"2026-12-11",at+200).join("\n");
 assert.match(lines,/Staff directly observed: 1 submitted forms/);
 assert.match(lines,/Staff recorded member report: 1 submitted forms/);
 assert.match(lines,/Staff recorded other source: 0 submitted forms/);
 assert.match(lines,/Member declined to share/);
 assert.match(lines,/Original linked revision unavailable or conflicting/);
 assert.match(lines,/Original external reference: Original external text/);
 assert.match(lines,/revision ID r1/);
 assert.equal(JSON.stringify(p),before);
 const handoff=buildHandoffReport({profile:p,activities:[],dailyNote:{date:"2026-12-11"},descriptiveAsOf:at+200});
 assert.ok(handoff.includes(lines));assert.match(handoff,/These counts are not verified clinical totals/);
});

test("descriptive handoff rejects invalid recording cutoffs and labels the occurrence zone",()=>{
 const p={careSchedule:{...defaultCareSchedule(),zone:"UTC"},formSubmissions:[]};
 for(const cutoff of [-1,0.5,NaN,Infinity,8640000000000001])assert.deepEqual(descriptiveHandoffLines(p,"2026-12-11",cutoff),[]);
 const lines=descriptiveHandoffLines(p,"2026-12-11",at);
 assert.ok(lines.includes("Occurrence day: 2026-12-11; event time zone: UTC"));
 assert.ok(lines.includes("Recorded through: "+new Date(at).toISOString()+" UTC cutoff"));
});
test("exact saved revision filter remains empty at an earlier cutoff and recovers without retargeting",()=>{
 const rows=[row("old","observed",another,at+100),row("target","reported",link,at+200)];
 const key=descriptivePlanKey(link);
 assert.deepEqual(filterDescriptiveForms(descriptiveFormObservations(rows,at+50),{plan:key}),[]);
 assert.deepEqual(filterDescriptiveForms(descriptiveFormObservations(rows,at+150),{plan:key}),[]);
 assert.deepEqual(filterDescriptiveForms(descriptiveFormObservations(rows,at+250),{plan:key}).map(r=>r.id),["target"]);
 assert.notEqual(descriptivePlanKey(link),descriptivePlanKey(another));
});
