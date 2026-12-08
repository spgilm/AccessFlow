import test from "node:test";
import assert from "node:assert/strict";
import {emptyTracking,recordMeasurement,normalizeTracking} from "../src/utils/tracking.js";
import {correctMeasurement} from "../src/utils/trackingHistory.js";
import {timestampedCareReport} from "../src/utils/residentialReporting.js";
const t=Date.UTC(2026,11,8,15),m={kind:"fluid-intake",value:250,unit:"mL",occurredAt:t};
test("timestamped manual measurements preserve original values and cutoff-corrected projections; legacy excluded",()=>{
 let state=recordMeasurement(emptyTracking(),{...m,id:"old"});
 state=recordMeasurement(state,{...m,id:"new",recordedAt:t+10});
 state=recordMeasurement(state,{...m,id:"late",recordedAt:t+30});
 state=correctMeasurement(state,"new",{id:"c",value:300,unit:"mL",now:t+20,reason:"Correction"});
 const tracking=normalizeTracking(JSON.parse(JSON.stringify(state)));
 assert.equal(tracking.measurements[0].recordedAt,undefined);
 assert.equal(tracking.measurements[1].recordedAt,t+10);
 const r=timestampedCareReport({tracking},"2026-12-08","all","mL",t+20);
 assert.equal(r.excludedLegacy,1);assert.equal(r.manualOriginal.length,1);assert.equal(r.originalTotals.other.total,250);assert.equal(r.amendedTotals.other.total,300);
 assert.equal(timestampedCareReport({tracking},"2026-12-08","all","mL",t+10).amendedTotals.other.total,250);
 assert.equal(timestampedCareReport({tracking},"2026-12-08","all","mL",t+9).originalTotals.other.total,0);
});
test("invalid recording times are not invented and corrections cannot predate timestamped originals",()=>{
 assert.throws(()=>recordMeasurement(emptyTracking(),{...m,id:"bad",recordedAt:t-1}));
 const state=recordMeasurement(emptyTracking(),{...m,id:"new",recordedAt:t+10});
 assert.throws(()=>correctMeasurement(state,"new",{id:"c",value:300,unit:"mL",now:t+1,reason:"Correction"}));
});
