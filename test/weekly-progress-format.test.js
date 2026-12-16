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
