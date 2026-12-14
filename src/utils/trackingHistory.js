/** Counter and measurement history. Preserve original baseline and append-only corrections; cutoff projections do not rewrite source records. */
import { createMeasurement } from "./measurement.js";

const validTime = n => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000;
const validId = id => typeof id === "string" && id.trim().length > 0 && id.length <= 200;
const validCount = n => Number.isSafeInteger(n) && n >= 0;
const reasonText = value => typeof value === "string" ? value.trim().slice(0,1000) : "";
const volumeUnits = new Set(["mL","L","us_fl_oz","us_cup","imperial_fl_oz"]);

// A migrated counter keeps its known total as a baseline, not invented events.
// History order is append order; device clock changes never rewrite older events.

/** Validate retained adjustment chain. */
export function normalizeCounterHistory(counter) {
  const fallback = {...counter,baselineCount:counter.count,adjustments:[]};
  if (!validCount(counter.baselineCount) || !Array.isArray(counter.adjustments)) return fallback;
  let count=counter.baselineCount;
  const adjustments=[], seen=new Set();
  for(const a of counter.adjustments) {
    if(!validId(a?.id)||seen.has(a.id)||![1,-1].includes(a.delta)||!validTime(a.occurredAt)||!validCount(count+a.delta)||
       (a.delta===-1&&!reasonText(a.reason))) return fallback;
    count+=a.delta;seen.add(a.id);
    adjustments.push({id:a.id,delta:a.delta,occurredAt:a.occurredAt,reason:reasonText(a.reason)});
  }
  if(count!==counter.count)return fallback;
  return {...counter,baselineCount:counter.baselineCount,adjustments};
}

/** Add explicit delta with supplied identity, time and reason. */
export function appendCounterAdjustment(counter,{id,delta,now,reason=""}) {
  if(!validId(id)||![1,-1].includes(delta)||!validTime(now))throw Error("Invalid counter adjustment");
  if(delta===-1&&!reasonText(reason))throw Error("Enter a correction reason");
  if(counter.adjustments.some(a=>a.id===id)||!validCount(counter.count+delta))return counter;
  return {...counter,count:counter.count+delta,updatedAt:now,
    adjustments:[...counter.adjustments,{id,delta,occurredAt:now,reason:reasonText(reason)}]};
}

/** Validate identified volume preset. */

export function makeContainerPreset({id,label,capacity,unit}) {
  if(!validId(id)||!reasonText(label)||!volumeUnits.has(unit))throw Error("Enter a container name and volume unit");
  const measurement=createMeasurement(capacity,unit);
  if(measurement.normalizedValue<=0)throw Error("Container capacity must be positive");
  return {id,label:reasonText(label),capacity:measurement.originalValue,unit};
}

/** Project valid presets. */
export function normalizeContainerPresets(items) {
  const result=[],seen=new Set();
  for(const item of Array.isArray(items)?items:[]) {
    try {const p=makeContainerPreset(item);if(!seen.has(p.id)){result.push(p);seen.add(p.id);}}
    catch { /* Invalid imported presets do not become buttons. */ }
  }
  return result;
}

/** Add validated preset to tracking. */
export function addContainerPreset(state,input) {
  const preset=makeContainerPreset(input);
  if(state.containerPresets.some(p=>p.id===preset.id))return state;
  return {...state,containerPresets:[...state.containerPresets,preset]};
}

/** Derive quantity from preset and selected fraction. */
export function containerQuantity(preset,fraction) {
  if(![0.25,0.5,0.75,1].includes(fraction))throw Error("Choose a supported serving fraction");
  const p=makeContainerPreset(preset);
  return {value:p.capacity*fraction,unit:p.unit};
}

// Corrections append revisions against original manual observations. The
// original row remains immutable and reports use only the latest revision.

/** Construct correction linked to original measurement. */
export function makeMeasurementCorrection(original,{id,value,unit,now,reason}) {
  if(!original||!validId(id)||!validTime(now)||!reasonText(reason)||(validTime(original.recordedAt)&&now<original.recordedAt))throw Error("Select an observation and enter a correction reason");
  const replacement=createMeasurement(value,unit);
  if(replacement.dimension!==original.dimension)throw Error("Correction must preserve measurement dimension");
  return {id,measurementId:original.id,recordedAt:now,reason:reasonText(reason),...replacement};
}

/** Validate corrections against original identities. */
export function normalizeMeasurementCorrections(items,measurements) {
  const originals=new Map(measurements.map(m=>[m.id,m])),seen=new Set(),result=[],latest=new Map();
  for(const item of Array.isArray(items)?items:[]) {
    try {
      if(seen.has(item?.id))continue;
      const correction=makeMeasurementCorrection(originals.get(item?.measurementId),{id:item.id,value:item.originalValue,unit:item.originalUnit,now:item.recordedAt,reason:item.reason});
      const prior=latest.get(correction.measurementId);
      if(prior&&correction.recordedAt<prior.recordedAt)continue;
      seen.add(correction.id);result.push(correction);latest.set(correction.measurementId,correction);
    } catch { /* Invalid or orphaned revisions are excluded. */ }
  }
  return result;
}

/** Append correction rather than overwrite original. */
export function correctMeasurement(state,measurementId,input) {
  if(state.measurementCorrections.some(c=>c.id===input.id))return state;
  const prior=state.measurementCorrections.filter(c=>c.measurementId===measurementId).at(-1);
  if(Object.hasOwn(input,"expectedCorrectionId")&&(prior?.id??null)!==input.expectedCorrectionId)throw Error("Measurement changed. Review the latest quantity before correcting it.");
  if(prior&&input.now<prior.recordedAt)throw Error("Correction recording time cannot precede the previous correction");
  const correction=makeMeasurementCorrection(state.measurements.find(m=>m.id===measurementId),input);
  return {...state,measurementCorrections:[...state.measurementCorrections,correction]};
}

/** Project original or corrected values at supplied cutoff. */
export function effectiveMeasurements(state,{asOf=Infinity,originalOnly=false}={}) {
  const latest=new Map(originalOnly?[]:state.measurementCorrections.filter(c=>c.recordedAt<=asOf).map(c=>[c.measurementId,c]));
  return state.measurements.map(original=>{
    const c=latest.get(original.id);
    if(!c)return original;
    const {originalValue,originalUnit,normalizedValue,normalizedUnit,dimension}=c;
    return {...original,originalValue,originalUnit,normalizedValue,normalizedUnit,dimension,correctionId:c.id};
  });
}

// A receipt is tied to a saved original ID, never the report date or an
// optimistic form value. Latest correction follows the same append order.

/** Resolve saved record and correction context by ID. */
export function savedMeasurementReceipt(state,id){
 const original=state.measurements.find(m=>m.id===id);
 if(!original)return null;
 const correction=state.measurementCorrections.filter(c=>c.measurementId===id).at(-1)??null;
 return {original,correction,current:correction??original};
}
