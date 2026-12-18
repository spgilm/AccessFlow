import test from "node:test";
import assert from "node:assert/strict";
import {buildWeeklyProgressSummary,buildWeeklyProgressReport,formatWeeklyProgressReport} from "../src/utils/progressDashboard.js";

test("precomputed weekly summary formats identically to compatibility entry point",()=>{
 const profile={name:"Fictional member",activities:[],supportEvents:[{date:"2026-12-14",label:"Requested a break"}]};
 const date="2026-12-16", goals=[];
 const summary=buildWeeklyProgressSummary(profile,date,goals);
 const before=JSON.stringify(summary);
 const report=formatWeeklyProgressReport(profile.name,summary);
 assert.equal(report,buildWeeklyProgressReport(profile,date,goals));
 assert.match(report,/Requested a break: 1/);
 assert.equal(JSON.stringify(summary),before);
});

test("weekly report preserves nullish name fallback and empty week",()=>{
 const summary=buildWeeklyProgressSummary(null,"2026-12-16");
 assert.equal(formatWeeklyProgressReport(undefined,summary),buildWeeklyProgressReport(null,"2026-12-16"));
 assert.match(formatWeeklyProgressReport(null,summary),/Student\/Client: Selected profile/);
 assert.match(formatWeeklyProgressReport("",summary),/Student\/Client: \n/);
});

import {weeklyDayStatus,weeklyGoalStatus} from "../src/utils/progressDashboard.js";
import {buildWeeklyPromptLevelCsv} from "../src/utils/staffExportHelpers.js";
import {getScheduleForDate} from "../src/utils/scheduleDateHelpers.js";

const activity=(label,completed,promptLevel)=>({label,completed,steps:[{label:"One step",completed,promptLevel}]});
const sample=()=>({name:"Fictional member",
  activities:[activity("Editable fallback",true,"Fallback")],
  schedulesByDate:{
    "2026-12-14":{activities:[activity("Laundry",true,"Independent")]},
    "2026-12-16":{activities:[]},
    "2026-12-17":{activities:[activity("Laundry",false,"Verbal")]},
    "2026-12-19":{activities:[activity("Laundry",true,"Later")]},
    "2026-12-13":{activities:[activity("Laundry",true,"Prior week")]},
  },
  supportEvents:[
    {date:"2026-12-14",label:"Declined"},
    {date:"2026-12-17",label:"Asked for help",createdAt:"2026-12-19T12:00:00"},
    {date:"2026-12-19",label:"Later",createdAt:"2026-12-14T12:00:00"},
    {createdAt:"2026-12-15T12:00:00",label:"Legacy event"},
    {date:"2026-12-13",label:"Prior week"},
  ],
});

test("weekly summaries never clone editable activities across missing dates",()=>{
  const profile=sample(),before=JSON.stringify(profile);
  assert.equal(getScheduleForDate(profile,"2026-12-15")[0].label,"Editable fallback","legacy editor behavior stays intact");
  const summary=buildWeeklyProgressSummary(profile,"2026-12-17");
  assert.deepEqual(summary.totals,{activities:2,completedActivities:1,steps:2,completedSteps:1});
  assert.equal(summary.activityPercent,50);
  assert.equal(summary.stepPercent,50);
  assert.deepEqual(summary.promptCounts,{Independent:1,Verbal:1});
  assert.equal(summary.recordedDays,3);
  assert.equal(summary.laterSavedDays,1);
  assert.equal(summary.includedDateKeys.length,4);
  assert.deepEqual(summary.activitiesByDate["2026-12-15"],[]);
  assert.equal(JSON.stringify(profile),before);
});

test("daily status distinguishes missing, saved empty and later dates",()=>{
  const summary=buildWeeklyProgressSummary(sample(),"2026-12-17");
  assert.deepEqual(summary.dailyStats.map(weeklyDayStatus),[
    "1/1 activities; 1/1 steps","No saved schedule","Saved empty schedule","0/1 activities; 0/1 steps",
    "Later date; excluded","Later saved schedule (1 activities); excluded","Later date; excluded",
  ]);
  assert.equal(summary.dailyStats.length,7);
  const report=formatWeeklyProgressReport("Fictional member",summary);
  assert.match(report,/Records through: 2026-12-17/);
  assert.match(report,/Saved schedule days: 3\/4/);
  assert.match(report,/Later saved schedule days excluded: 1/);
  assert.match(report,/2026-12-15: No saved schedule/);
  assert.match(report,/2026-12-16: Saved empty schedule/);
  assert.match(report,/2026-12-19: Later saved schedule/);
});

test("without dated activity evidence percentages are unavailable, never zero or invented",()=>{
  const profile={activities:[activity("Unlinked editable",true,"Independent")]};
  const summary=buildWeeklyProgressSummary(profile,"2026-12-14");
  assert.equal(summary.recordedDays,0);
  assert.equal(summary.activityPercent,null);
  assert.equal(summary.stepPercent,null);
  assert.deepEqual(summary.totals,{activities:0,completedActivities:0,steps:0,completedSteps:0});
  const report=formatWeeklyProgressReport("Fictional member",summary);
  assert.match(report,/no recorded activities/);
  assert.match(report,/no recorded steps/);
  assert.doesNotMatch(report,/Unlinked editable|Independent/);
});

test("linked goal targets retain either-target semantics while distinguishing absence of evidence",()=>{
  const goals=[
    {id:1,title:"Day target",linkedActivityName:"laundry",targetDays:1,targetPercent:100},
    {id:2,title:"Percent target",linkedActivityName:"laundry",targetDays:3,targetPercent:50},
    {id:3,title:"Unmet",linkedActivityName:"laundry",targetDays:2,targetPercent:100},
    {id:4,title:"No linked data",linkedActivityName:"shopping",targetDays:1,targetPercent:30},
    {id:5,title:"Inactive",linkedActivityName:"laundry",isActive:false},
  ];
  const {goalSummaries}=buildWeeklyProgressSummary(sample(),"2026-12-17",goals);
  assert.deepEqual(goalSummaries.map(g=>g.id),[1,2,3,4]);
  assert.deepEqual(goalSummaries.map(weeklyGoalStatus),["Target met","Target met","Target not met yet","No linked days recorded"]);
  assert.deepEqual(goalSummaries[0].daysWithActivity,["2026-12-14","2026-12-17"]);
  assert.deepEqual(goalSummaries[0].daysCompleted,["2026-12-14"]);
  assert.equal(goalSummaries[3].percent,null);
});

test("report cutoff follows explicit event date before recording timestamp, preserving refusal evidence",()=>{
  const profile=sample();
  const early=buildWeeklyProgressSummary(profile,"2026-12-17");
  assert.deepEqual(early.supportEvents.map(e=>e.label),["Declined","Asked for help","Legacy event"]);
  assert.deepEqual(early.supportCounts,{Declined:1,"Asked for help":1,"Legacy event":1});
  const complete=buildWeeklyProgressSummary(profile,"2026-12-20");
  assert.equal(complete.totals.completedActivities,2);
  assert.equal(complete.supportCounts.Later,1);
  assert.equal(complete.laterSavedDays,0);
  assert.equal(profile.supportEvents.length,5);
});

test("prompt CSV and summary use the same included rows with no phantom or later entries",()=>{
  const summary=buildWeeklyProgressSummary(sample(),"2026-12-17");
  const csv=buildWeeklyPromptLevelCsv(summary);
  assert.equal(csv.split("\n").length,1+Object.values(summary.promptCounts).reduce((sum,n)=>sum+n,0));
  assert.equal(csv,['"Date","Activity","Step","Prompt Level"','"2026-12-14","Laundry","One step","Independent"','"2026-12-17","Laundry","One step","Verbal"'].join("\n"));
  assert.doesNotMatch(csv,/Fallback|Later|Prior week/);
  const empty=buildWeeklyPromptLevelCsv(buildWeeklyProgressSummary(null,"2026-12-17"));
  assert.equal(empty,'"Date","Activity","Step","Prompt Level"');
});

import {buildWeeklyDailyEvidenceCsv,buildWeeklySupportEventCsv} from "../src/utils/staffExportHelpers.js";
import {projectDailyDocumentation} from "../src/utils/dailyDocumentation.js";
test("weekly evidence CSV has only included days and exactly reconciles daily receipts",()=>{
 const profile=sample(),summary=buildWeeklyProgressSummary(profile,"2026-12-17");
 const rows=buildWeeklyDailyEvidenceCsv(summary).split("\n");
 assert.equal(rows.length,5);
 const sum=[0,0,0,0,0];
 for(let i=0;i<summary.includedDateKeys.length;i++){
  const date=summary.includedDateKeys[i],receipt=projectDailyDocumentation(profile,date).evidenceCsv.split("\n")[1];
  assert.equal(rows[i+1],receipt.replace(',"Fictional member"',''));
  const cells=rows[i+1].slice(1,-1).split('","');
  [2,3,5,6,8].forEach((index,j)=>sum[j]+=Number(cells[index]));
 }
 assert.deepEqual(sum,[2,1,2,1,3]);
 assert.doesNotMatch(rows.join("\n"),/2026-12-19|2026-12-13/);
});
test("weekly support CSV preserves explicit date precedence and exact selected event count",()=>{
 const summary=buildWeeklyProgressSummary(sample(),"2026-12-17");
 const rows=buildWeeklySupportEventCsv(summary).split("\n");
 assert.equal(rows.length,1+summary.supportEvents.length);
 assert.match(rows[1],/"2026-12-14","","","Declined",""/);
 assert.match(rows[2],/"2026-12-17","2026-12-19T/);
 assert.match(rows[3],/"2026-12-15","2026-12-15T/);
 assert.doesNotMatch(rows.join("\n"),/"Later"|"Prior week"/);
});
