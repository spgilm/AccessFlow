import { createMeasurement } from "./measurement.js";
// Structured prototype records are profile-scoped. Time is supplied by callers,
// so reducers are deterministic and timers survive unmounts and reloads.
export const trackingVersion = 1;
const measurementKinds = new Set(["fluid-intake","fluid-output","food-weight","body-weight","length","temperature"]);
const kindDimension = {"fluid-intake":"volume","fluid-output":"volume","food-weight":"mass","body-weight":"mass","length":"length","temperature":"temperature"};
const validTime = value => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
const validText = value => typeof value === "string" && value.trim().length > 0;
const validId = value => validText(value) && value.length <= 200;
const validCount = value => Number.isSafeInteger(value) && value >= 0;
export function emptyTracking() { return { version:trackingVersion, unitSystem:"us", measurements:[], timers:[], counters:[] }; }
export function normalizeTracking(value) {
  const next = emptyTracking();
  if (!value || typeof value !== "object") return next;
  next.unitSystem = value.unitSystem === "metric" ? "metric" : "us";
  const unique = (items, parse) => {
    const seen = new Set(), result = [];
    for (const item of Array.isArray(items) ? items : []) {
      if (!item || !validId(item.id) || seen.has(item.id)) continue;
      const row = parse(item);
      if (row) { seen.add(item.id); result.push(row); }
    }
    return result;
  };
  next.measurements = unique(value.measurements, item => {
    if (!measurementKinds.has(item.kind) || !validTime(item.occurredAt)) return null;
    try {
      const measurement = createMeasurement(item.originalValue,item.originalUnit);
      return measurement.dimension === kindDimension[item.kind] ? { id:item.id, kind:item.kind, occurredAt:item.occurredAt, ...measurement } : null;
    } catch { return null; }
  });
  next.timers = unique(value.timers, item => {
    if (!validText(item.label) || !validTime(item.startedAt)) return null;
    if (item.endedAt !== null && (!validTime(item.endedAt) || item.endedAt < item.startedAt)) return null;
    return { id:item.id,label:item.label.trim(),startedAt:item.startedAt,endedAt:item.endedAt };
  });
  next.counters = unique(value.counters, item => {
    if (!validText(item.label) || !validCount(item.count) || !validTime(item.updatedAt)) return null;
    return { id:item.id,label:item.label.trim(),count:item.count,updatedAt:item.updatedAt };
  });
  return next;
}
export function recordMeasurement(state, {id,kind,value,unit,occurredAt}) {
  const measurement = createMeasurement(value,unit);
  if (!validId(id) || !validTime(occurredAt) || !measurementKinds.has(kind) || measurement.dimension !== kindDimension[kind]) throw new RangeError("Invalid measurement record");
  if (state.measurements.some(x=>x.id===id)) return state;
  return {...state,measurements:[...state.measurements,{id,kind,occurredAt,...measurement}]};
}
export function startEventTimer(state,{id,label,now}) {
  if (!validId(id)||!validText(label)||!validTime(now)) throw new RangeError("Invalid timer");
  if (state.timers.some(x=>x.id===id)) return state;
  return {...state,timers:[...state.timers,{id,label:label.trim(),startedAt:now,endedAt:null}]};
}
export function stopEventTimer(state,id,now) {
  if (!validTime(now)) throw new RangeError("Invalid end time");
  const timer=state.timers.find(x=>x.id===id);
  if (!timer || timer.endedAt!==null) return state;
  if (now<timer.startedAt) throw new RangeError("End time is before start time");
  return {...state,timers:state.timers.map(x=>x.id===id?{...x,endedAt:now}:x)};
}
export function elapsedMilliseconds(timer,now) {
  return Math.max(0,(timer.endedAt ?? now)-timer.startedAt);
}
export function formatDuration(ms) {
  const seconds=Math.floor(Math.max(0,ms)/1000);
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,"0")).join(":");
}
export function addCounter(state,{id,label,now}) {
  if (!validId(id)||!validText(label)||!validTime(now)) throw new RangeError("Invalid counter");
  if (state.counters.some(x=>x.id===id)) return state;
  return {...state,counters:[...state.counters,{id,label:label.trim(),count:0,updatedAt:now}]};
}
export function adjustCounter(state,id,delta,now) {
  if (![1,-1].includes(delta)||!validTime(now)) throw new RangeError("Invalid counter adjustment");
  const counter=state.counters.find(x=>x.id===id);
  if (!counter || !validCount(counter.count+delta)) return state;
  return {...state,counters:state.counters.map(x=>x.id===id?{...x,count:x.count+delta,updatedAt:now}:x)};
}
export function trackingForProfile(profile) {
  return normalizeTracking(profile?.tracking);
}
