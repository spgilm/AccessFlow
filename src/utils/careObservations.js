import { createMeasurement, numericValue } from "./measurement.js";

export const careSources = Object.freeze({
  member: "Member self-report",
  assisted: "Assisted self-report",
  observed: "Staff directly observed",
  reported: "Staff recorded member report",
  other: "Staff recorded other source",
  unspecified: "Source unspecified"
});
export const careKinds = Object.freeze({
  sleep: "Sleep", meal: "Food", drink: "Fluid intake", bowel: "Bowel movement", "bed-check": "Bed check"
});
const memberSources = new Set(["member", "assisted"]);
const statuses = {
  sleep: ["slept", "awake", "unknown"], meal: ["ate", "none", "unknown"],
  drink: ["drank", "none", "unknown"], bowel: ["occurred", "none", "unknown"],
  "bed-check": ["completed", "not-completed", "unknown"]
};
const validId = v => typeof v === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
const validTime = v => Number.isSafeInteger(v) && v >= 0 && v <= 8640000000000000;
const cleanText = v => typeof v === "string" ? v.trim().slice(0, 2000) : "";
const present = v => v !== undefined && v !== null && String(v).trim() !== "";

export function careStatuses(kind) { return Object.hasOwn(statuses, kind) ? statuses[kind] : []; }
export function createCareObservation(input) {
  const { id, kind, source, status, occurredAt, recordedAt } = input;
  if (!validId(id) || !Object.hasOwn(careKinds, kind) || !Object.hasOwn(careSources, source) ||
      !careStatuses(kind).includes(status) || !validTime(occurredAt) || !validTime(recordedAt) ||
      occurredAt > recordedAt) throw Error("Choose a valid observation, source and event time");
  if (kind === "bed-check" && memberSources.has(source)) throw Error("Bed checks are staff responsibilities");
  const row = { id, kind, source, status, occurredAt, recordedAt, notes: cleanText(input.notes) };
  if (input.scheduledFor!==undefined) {
    if(kind!=="bed-check"||source!=="observed"||status!=="completed"||!validTime(input.scheduledFor)||input.scheduledFor>occurredAt)throw Error("Invalid scheduled bed-check link");
    row.scheduledFor=input.scheduledFor;
  }
  if (kind === "sleep" && status === "slept" && present(input.sleepMinutes)) {
    const minutes = numericValue(input.sleepMinutes);
    if (!Number.isSafeInteger(minutes) || minutes < 1 || minutes > 1440) throw Error("Enter sleep duration from 1 to 1440 minutes");
    row.sleepMinutes = minutes;
  }
  if (kind === "meal" && status === "ate" && present(input.mealPercent)) {
    const percent = numericValue(input.mealPercent);
    if (percent < 0 || percent > 100) throw Error("Enter a percentage from 0 to 100");
    row.mealPercent = percent;
  }
  if (kind === "drink" && status === "drank" && present(input.quantity?.value)) {
    const q = createMeasurement(input.quantity.value, input.quantity.unit);
    if (q.dimension !== "volume" || q.normalizedValue <= 0) throw Error("Enter a positive fluid volume");
    row.quantity = q;
  }
  return row;
}
export function normalizeCareObservations(items) {
  const rows = [], seen = new Set();
  for (const item of Array.isArray(items) ? items : []) {
    try {
      if (!item || seen.has(item.id)) continue;
      rows.push(createCareObservation({...item, quantity:item.quantity ? {
        value:item.quantity.originalValue, unit:item.quantity.originalUnit
      } : undefined}));
      seen.add(item.id);
    } catch { /* Invalid imported observations cannot contribute to reporting. */ }
  }
  return rows;
}
export function appendCareObservation(profile, input, channel) {
  const row = createCareObservation(input);
  // This prototype has a UI boundary, not authenticated member authorization.
  if (channel === "member" && (!profile.careSelfReportEnabled || !memberSources.has(row.source))) throw Error("Member reporting is unavailable");
  if (channel === "staff" && memberSources.has(row.source)) throw Error("Choose a staff recording source");
  if (!["member","staff"].includes(channel)) throw Error("Invalid reporting channel");
  const records = profile.careObservations ?? [];
  if (records.some(r => r.id === row.id || (row.scheduledFor!==undefined && r.kind==="bed-check" && r.status==="completed" && r.source==="observed" && r.scheduledFor===row.scheduledFor))) return profile;
  return {...profile, careObservations:[...records,row]};
}
// Source is not a reliability score. Review must preserve the member's account.
export function careSourceGroup(source) {
  return ["member","assisted","reported"].includes(source) ? "self-report" :
    source === "observed" ? "observed" : "other";
}
// Existing form records remain authoritative; timelines only project them.
export function careTimeline(profile) {
  const rows = normalizeCareObservations(profile?.careObservations), seen = new Set();
  for (const form of profile?.formSubmissions ?? []) {
    if (!form || seen.has(form.id) || form.templateVersion !== 1 || !validTime(form.recordedAt)) continue;
    const a = form.answers ?? {};
    const shared = {id:"form:"+form.id, source:"unspecified", occurredAt:form.recordedAt,
      recordedAt:form.recordedAt, submissionId:form.id};
    if (form.templateId === "meal-observation" && ["yes","no"].includes(a.participated)) {
      rows.push({...shared,kind:"meal",status:a.participated==="yes"?"ate":"unknown",
        mealPercent:a.consumption,notes:cleanText(a.notes??a.reason)});
      seen.add(form.id);
    } else if (form.templateId === "bowel-observation" && ["observed","none","unknown"].includes(a.status)) {
      rows.push({...shared,kind:"bowel",status:a.status==="observed"?"occurred":a.status,notes:cleanText(a.notes)});
      seen.add(form.id);
    }
  }
  return rows.sort((a,b)=>b.occurredAt-a.occurredAt);
}
