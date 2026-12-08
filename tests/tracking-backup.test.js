import test from "node:test";
import assert from "node:assert/strict";
import { normalizeImportedProfile } from "../src/utils/importHelpers.js";
import { buildNormalizedWorkspaceExport } from "../src/utils/normalizedExport.js";
import { emptyTracking, recordMeasurement, startEventTimer, addCounter } from "../src/utils/tracking.js";
test("legacy profiles keep existing records and tracking defaults",()=>{
  const profile=normalizeImportedProfile({id:"p",name:"Fictional",supportEvents:[{id:"legacy"}]});
  assert.deepEqual(profile.tracking,emptyTracking());
  assert.equal(profile.supportEvents[0].id,"legacy");
});
test("backup round trip and normalized export preserve profile-scoped tracking",()=>{
  let tracking=recordMeasurement(emptyTracking(),{id:"m",kind:"fluid-intake",value:8,unit:"us_fl_oz",occurredAt:100});
  tracking=startEventTimer(tracking,{id:"t",label:"Event",now:100});
  tracking=addCounter(tracking,{id:"c",label:"Count",now:100});
  const profile=normalizeImportedProfile(JSON.parse(JSON.stringify({id:"p",name:"Fictional",tracking})));
  assert.deepEqual(profile.tracking,tracking);
  const out=buildNormalizedWorkspaceExport({profiles:[profile]});
  assert.equal(out.measurements[0].profileId,"p");
  assert.equal(out.eventTimers[0].endedAt,null);
  assert.equal(out.eventCounters[0].count,0);
});
