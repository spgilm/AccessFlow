import test from "node:test";
import assert from "node:assert/strict";
import {projectDailyDocumentation} from "../src/utils/dailyDocumentation.js";
import {recordDateKey} from "../src/utils/datedReview.js";
import {buildWeeklyProgressSummary} from "../src/utils/progressDashboard.js";

const date="2026-12-17";
const activity=(label,completed,steps)=>({label,completed,steps});
const fixture=()=>({
 name:'Demo, "Member"',
 activities:[activity("Editable fallback",true,[])],
 schedulesByDate:{
  "2026-12-16":{activities:[]},
  [date]:{activities:[activity("Library",true,[{label:"Choose a book",completed:true,promptLevel:"Verbal"},{label:"Return book",completed:false}]),activity("Rest",false,[])]},
  "2026-12-18":{activities:[activity("Later",true,[])]}
 },
 documentationByDate:{[date]:{date:"2026-12-18",observation:"Fictional note"}},
 supportEvents:[{date,label:"Declined",createdAt:"2026-12-18T12:00:00Z"},{date,label:"Asked for help"},{createdAt:"2026-12-17T12:00:00",label:"Legacy"},{date:"2026-12-18",label:"Later"},{createdAt:"invalid",label:"Invalid"},null]
});
test("dated daily note, activity CSV and receipt share a single saved schedule and event scope",()=>{
 const profile=fixture(),before=JSON.stringify(profile),p=projectDailyDocumentation(profile,date);
 assert.equal(p.dailyNote.date,date);
 assert.equal(p.scheduleState,"recorded");
 assert.deepEqual(p.stats,{totalActivities:2,completedActivities:1,totalSteps:2,completedSteps:1,activityPercent:50,stepPercent:50});
 assert.deepEqual(p.events.map(e=>e.label),["Declined","Asked for help","Legacy"]);
 assert.match(p.text,/1\/2 activities complete \(50%\)/);
 assert.match(p.text,/1\/2 task-analysis steps complete \(50%\)/);
 assert.match(p.text,/Recording time: 2026-12-18T12:00:00.000Z: Declined/);
 assert.match(p.text,/Recording time: not available: Asked for help/);
 assert.match(p.text,/Fictional note/);
 assert.match(p.activityCsv,/"2026-12-17","Demo, ""Member""","Library","complete","1","2","50%"/);
 assert.match(p.activityCsv,/"Rest","not complete","0","0",""/);
 assert.match(p.evidenceCsv,/"2026-12-17","Demo, ""Member""","recorded","2","1","50","2","1","50","3"/);
 assert.doesNotMatch(p.text+p.activityCsv,/Editable fallback|Later|Invalid/);
 assert.equal(JSON.stringify(profile),before);
});
test("missing and saved-empty dates have distinct receipts and no invented percentages",()=>{
 for(const [day,state] of [["2026-12-15","missing"],["2026-12-16","empty"]]){
  const p=projectDailyDocumentation(fixture(),day);
  assert.equal(p.scheduleState,state);
  assert.equal(p.activityCsv.split("\n").length,1);
  assert.match(p.evidenceCsv,new RegExp('"'+state+'","0","0","","0","0","","0"'));
  assert.match(p.text,/no recorded activities/);
  assert.match(p.text,/no recorded steps/);
  assert.doesNotMatch(p.text,/0%|Editable fallback/);
 }
});
test("date selection precedence and invalid times agree in daily and weekly reporting",()=>{
 assert.equal(recordDateKey({date,createdAt:"invalid"}),date);
 assert.equal(recordDateKey({createdAt:0}),recordDateKey({createdAt:new Date(0).toISOString()}));
 for(const row of [null,{}, {createdAt:Infinity},{createdAt:1e50},{createdAt:"invalid"}])assert.equal(recordDateKey(row),null);
 const profile=fixture();
 assert.deepEqual(buildWeeklyProgressSummary(profile,date).supportEvents,projectDailyDocumentation(profile,date).events);
});
test("weekly counts safely preserve labels that coincide with object prototype keys",()=>{
 const summary=buildWeeklyProgressSummary({schedulesByDate:{[date]:{activities:[activity("Example",false,[{promptLevel:"__proto__"},{promptLevel:"constructor"}])]}},supportEvents:[{date,label:"__proto__"},{date,label:"__proto__"},{date,label:"constructor"}]},date);
 assert.equal(summary.supportCounts.__proto__,2);
 assert.equal(summary.supportCounts.constructor,1);
 assert.equal(summary.promptCounts.__proto__,1);
 assert.equal(summary.promptCounts.constructor,1);
 assert.equal(Object.getPrototypeOf(summary.supportCounts),Object.prototype);
});

import {buildHandoffReport} from "../src/utils/handoffReport.js";
test("dated support CSV reconciles complete event scope with explicit recording time and handoff count",()=>{
 const profile=fixture(),p=projectDailyDocumentation(profile,date);
 assert.equal(p.supportCsv.split("\n").length,p.events.length+1);
 assert.match(p.supportCsv,/"2026-12-17","2026-12-18T12:00:00.000Z","","Declined",""/);
 assert.match(p.supportCsv,/"2026-12-17","","","Asked for help",""/);
 assert.doesNotMatch(p.supportCsv,/Later|Invalid/);
 const handoff=buildHandoffReport({profile,activities:p.schedule.activities,scheduleRecorded:p.schedule.recorded,dailyNote:p.dailyNote,dailyEvidence:p,supportEvents:p.events});
 assert.match(handoff,/1\/2 activities complete/);
 assert.match(handoff,/1\/2 steps complete/);
 assert.match(handoff,/Selected-date support events: 3/);
 assert.match(handoff,/Recording time: 2026-12-18T12:00:00.000Z: Declined/);
 assert.doesNotMatch(handoff,/Editable fallback|Later|Invalid/);
});

test("daily note provenance distinguishes missing, saved blank, and unknown update times without mutating records",()=>{
 const profile=fixture();
 for(const [saved,recorded,time] of [[undefined,false,null],[{},true,null],[{updatedAt:"invalid"},true,null],[{updatedAt:"2026-12-18T12:00:00Z"},true,"2026-12-18T12:00:00.000Z"]]){
  profile.documentationByDate[date]=saved;
  const before=JSON.stringify(profile),p=projectDailyDocumentation(profile,date);
  assert.equal(p.noteRecorded,recorded);
  assert.equal(p.noteUpdatedAt,time);
  assert.equal(p.dailyNote.updatedAt,time);
  assert.match(p.noteProvenance,recorded?/Saved daily note; last recorded update:/:/No saved daily note/);
  if(recorded)assert.ok(p.noteProvenance.endsWith(time??"not available"));
  const handoff=buildHandoffReport({profile,activities:p.schedule.activities,scheduleRecorded:true,dailyNote:p.dailyNote,dailyEvidence:p,supportEvents:p.events});
  assert.ok(p.text.includes(p.noteProvenance));
  assert.ok(handoff.includes(p.noteProvenance));
  assert.equal(JSON.stringify(profile),before);
 }
});

test("note provenance receipt reconciles the selected-date narrative and handoff without changing existing CSV schemas",()=>{
 const profile=fixture();
 profile.documentationByDate[date]={updatedAt:"2026-12-18T10:11:12Z",observation:"Recorded"};
 const p=projectDailyDocumentation(profile,date);
 assert.equal(p.noteProvenanceCsv.split("\n")[0],'"date","profile","note_recorded","last_recorded_update_utc"');
 assert.match(p.noteProvenanceCsv,/"yes","2026-12-18T10:11:12.000Z"/);
 assert.ok(p.text.includes(p.noteUpdatedAt));
 const handoff=buildHandoffReport({profile,activities:p.schedule.activities,scheduleRecorded:p.schedule.recorded,dailyNote:p.dailyNote,dailyEvidence:p,supportEvents:p.events});
 assert.ok(handoff.includes(p.noteUpdatedAt));
 const missing=projectDailyDocumentation(profile,"2000-01-05");
 assert.match(missing.noteProvenanceCsv,/"no",""$/);
 assert.match(missing.text,/No saved daily note/);
});
