import test from "node:test";
import assert from "node:assert/strict";
import { createCareObservation } from "../src/utils/careObservations.js";
import { emptyTracking,recordMeasurement } from "../src/utils/tracking.js";
import { createMeasurement } from "../src/utils/measurement.js";
import { fluidTotalsBySource } from "../src/utils/residentialReporting.js";
test("source-separated intake does not duplicate form projections or combine provenance",()=>{
 const now=new Date(2026,11,9,1).getTime();
 const row=(id,source,value)=>createCareObservation({id,source,kind:"drink",status:"drank",occurredAt:now,recordedAt:now,quantity:{value,unit:"mL"}});
 const tracking=recordMeasurement(emptyTracking(),{id:"m",kind:"fluid-intake",value:100,unit:"mL",occurredAt:now});
 const form={id:"f",templateId:"meal-observation",templateVersion:1,recordedAt:now,answers:{participated:"yes",fluid:createMeasurement(50,"mL")}};
 const profile={careObservations:[row("a","member",200),row("b","reported",25),row("c","observed",125)],formSubmissions:[form,form]};
 assert.deepEqual(fluidTotalsBySource(profile,tracking,"2026-12-08","overnight","mL"),{
   observed:{count:1,total:125},"self-report":{count:2,total:225},other:{count:2,total:150}
 });
 assert.equal(tracking.measurements.length,1);
 assert.equal(fluidTotalsBySource(profile,tracking,"2026-12-08","day","mL").observed.total,0);
});
