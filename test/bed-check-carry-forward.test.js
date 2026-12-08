import test from "node:test";
import assert from "node:assert/strict";
import {saveUnitNight,appendBedCheck,carriedCheck,nightSlots,currentCheck,nightSummary,nightRangeSummary,unitNightRows,currentRound,saveUnitRoster,normalizeBedCheckNights} from "../src/utils/unitBedChecks.js";
import {normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";
const date="2026-12-06",unit="Unit A",roster=[{memberId:"a",interval:15,start:"20:00",end:"06:00"}],profiles=[{id:"a",name:"A"},{id:"b",name:"B"}];
function fixture(){
 let p=saveUnitNight(profiles,roster,date,unit);
 const slots=nightSlots(p[0].bedCheckNights[0]);
 return {slots,get night(){return p[0].bedCheckNights[0]},get profiles(){return p},record(i,status,extra={}){p=appendBedCheck(p,"a",date,{id:"check-"+i+"-"+p[0].bedCheckNights[0].entries.length,scheduledFor:slots[i],status,staff:"AB",...extra},slots.at(-1)+60000);}};
}
test("awake and asleep carry forward only across unconfirmed slots; temporary overrides resume",()=>{
 const f=fixture();f.record(0,"awake");f.record(3,"asleep");f.record(5,"toilet");f.record(7,"awake");
 assert.equal(carriedCheck(f.night,f.slots[1]).status,"awake");
 assert.equal(carriedCheck(f.night,f.slots[4]).status,"asleep");
 assert.equal(currentCheck(f.night,f.slots[5]).status,"toilet");
 assert.equal(carriedCheck(f.night,f.slots[6]).status,"asleep");
 assert.equal(carriedCheck(f.night,f.slots[8]).status,"awake");
 assert.equal(nightSummary(f.night,f.slots.at(-1)).observed,4);
 f.record(0,"asleep",{note:"Correction"});
 assert.equal(carriedCheck(f.night,f.slots[1]).status,"asleep");
 assert.equal(currentCheck(f.night,f.slots[7]).status,"awake");
});
test("explicit LOA range persists and early return terminates range without fabricated observations",()=>{
 const f=fixture();f.record(0,"loa",{loaThroughEnd:true});f.record(2,"unobserved",{note:"No observation"});
 assert.equal(carriedCheck(f.night,f.slots[3]).loaRange,true);
 assert.equal(nightRangeSummary(f.night,f.slots.at(-1)).loaRangeDue,39);
 assert.equal(nightSummary(f.night,f.slots.at(-1)).observed,0);
 f.record(8,"awake");
 assert.equal(carriedCheck(f.night,f.slots[9]).status,"awake");
 assert.equal(nightRangeSummary(f.night,f.slots.at(-1)).loaRangeDue,6);
 assert.equal(currentRound(unitNightRows(f.profiles,date,unit),f.slots.at(-1))[0],f.slots[9]);
 assert.equal(normalizeBedCheckNights(JSON.parse(JSON.stringify([f.night])))[0].entries[0].loaThroughEnd,true);
});
test("reusable roster persists, moves membership and leaves existing charts unchanged",()=>{
 const saved=saveUnitNight(profiles,roster,date,unit),pref=saveUnitRoster(saved,roster,unit);
 assert.deepEqual(pref[0].bedCheckPreference,{unit,start:"20:00",end:"06:00",interval:15});
 assert.equal(pref[0].bedCheckNights,saved[0].bedCheckNights);
 const moved=saveUnitRoster(pref,roster,"Unit B");
 assert.equal(moved[0].bedCheckPreference.unit,"Unit B");
 assert.equal(moved[0].bedCheckNights[0].unit,unit);
 const imported=normalizeImportedProfile(moved[0]);
 assert.deepEqual(imported.bedCheckPreference,moved[0].bedCheckPreference);
 assert.equal(buildNormalizedWorkspaceExport({profiles:[imported]}).bedCheckPreferences.length,1);
 assert.equal(saveUnitRoster(moved,[],"Unit B")[0].bedCheckPreference,null);
});
