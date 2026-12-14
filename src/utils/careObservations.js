/** Descriptive care observation validation and profile-local append operations. Preserve source, occurrence and recording time, and exact plan links. */
import { createMeasurement, numericValue } from "./measurement.js";
import {validateCarePlanLink,eligibleCarePlans,matchesCarePlanLink} from "./carePlanRegister.js";
import {validateFormObservation} from "./formObservationContext.js";

export const careSources = Object.freeze({
  member: "Member self-report",
  assisted: "Assisted self-report",
  observed: "Staff directly observed",
  reported: "Staff recorded member report",
  other: "Staff recorded other source",
  unspecified: "Source unspecified"
});
export const careKinds = Object.freeze({
  sleep: "Sleep", meal: "Food", drink: "Fluid intake", bowel: "Bowel movement", "bed-check": "Bed check", "task-assistance": "Task assistance"
});
const memberSources = new Set(["member", "assisted"]);
const statuses = {
  sleep: ["slept", "awake", "unknown"], meal: ["ate", "none", "unknown"],
  drink: ["drank", "none", "unknown"], bowel: ["occurred", "none", "unknown"],
  "bed-check": ["completed", "not-completed", "unknown"],
  "task-assistance": ["independent", "verbal", "gesture", "model", "physical", "declined", "unknown"]
};
const validId = v => typeof v === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
const validTime = v => Number.isSafeInteger(v) && v >= 0 && v <= 8640000000000000;
const cleanText = v => typeof v === "string" ? v.trim().slice(0, 2000) : "";
const present = v => v !== undefined && v !== null && String(v).trim() !== "";

/** Return the allowed status vocabulary for a known care category. */
/** Return allowed statuses for a known kind. */
export function careStatuses(kind) { return Object.hasOwn(statuses, kind) ? statuses[kind] : []; }
/** Validate an explicit observation and return a new record; source and actual event/recording times remain distinct. */
/** Validate metadata and kind-specific values before constructing a record. */
export function createCareObservation(input) {
  const { id, kind, source, status, occurredAt, recordedAt } = input;
  if (!validId(id) || !Object.hasOwn(careKinds, kind) || !Object.hasOwn(careSources, source) ||
      !careStatuses(kind).includes(status) || !validTime(occurredAt) || !validTime(recordedAt) ||
      occurredAt > recordedAt) throw Error("Choose a valid observation, source and event time");
  if (kind === "bed-check" && memberSources.has(source)) throw Error("Bed checks are staff responsibilities");
  const row = { id, kind, source, status, occurredAt, recordedAt, notes: cleanText(input.notes) };
  if (kind === "task-assistance") {
    const task = cleanText(input.task);
    if (!task || task.length > 200) throw Error("Describe the task (maximum 200 characters)");
    row.task = task;
  }
  // Preserve a staff-entered external reference as original text, not verified approval.
  // Keep the dedicated overnight observation contract unchanged.
  if(kind!=="bed-check"){
    const planReference=cleanText(input.planReference);
    if(planReference.length>200)throw Error("Keep the care-plan reference within 200 characters");
    if(planReference)row.planReference=planReference;
    if(input.planLink!==undefined)row.planLink=validateCarePlanLink(input.planLink);
  }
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
/** Normalize accepted records in source order; duplicate IDs do not create extra observations. */
/** Normalize imported rows using existing validity rules. */
export function normalizeCareObservations(items) {
  const rows = [], seen = new Set();
  // Replay each imported row in order, keeping only the first valid occurrence of an ID.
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
/** Append one explicit report to the selected profile with channel-specific source validation. */
/** Validate and append an explicit observation for the supplied channel. */
export function appendCareObservation(profile, input, channel) {
  const row = createCareObservation(input);
  // This prototype has a UI boundary, not authenticated member authorization.
  if (channel === "member" && (!profile.careSelfReportEnabled || !memberSources.has(row.source))) throw Error("Member reporting is unavailable");
  if (channel === "staff" && memberSources.has(row.source)) throw Error("Choose a staff recording source");
  if (!["member","staff"].includes(channel)) throw Error("Invalid reporting channel");
  const records = profile.careObservations ?? [];
  // Match stable record IDs or the existing scheduled-bed-check idempotency key.
  if (records.some(r => r.id === row.id || (row.scheduledFor!==undefined && r.kind==="bed-check" && r.status==="completed" && r.source==="observed" && r.scheduledFor===row.scheduledFor))) return profile;
  if(row.planLink){
    // New links must refer to an eligible exact revision in this profile. Historical imports retain their snapshots.
    if(channel!=="staff"||!eligibleCarePlans(profile.carePlanRevisions,row.kind,row.occurredAt,row.recordedAt).some(plan=>matchesCarePlanLink(plan,row.planLink)))throw Error("Plan revision is no longer eligible; choose another or clear the link");
  }
  return {...profile, careObservations:[...records,row]};
}
// Source is not a reliability score. Review must preserve the member's account.
/** Group original sources for reporting without rewriting records. */
export function careSourceGroup(source) {
  return ["member","assisted","reported"].includes(source) ? "self-report" :
    source === "observed" ? "observed" : "other";
}
// Existing form records remain authoritative; timelines only project them.
/** Project care and supported legacy forms without writing or changing their provenance. */
/** Project observation history for review. */
export function careTimeline(profile) {
  const rows = normalizeCareObservations(profile?.careObservations), seen = new Set();
  // Traverse retained form submissions once; only known version-one projections qualify.
  for (const form of profile?.formSubmissions ?? []) {
    if (!form || seen.has(form.id) || form.templateVersion !== 1 || !validTime(form.recordedAt)) continue;
    const a = form.answers ?? {};
    let context;
    try{context=validateFormObservation(form.template??{id:form.templateId},form.observation,form.recordedAt);}catch{continue;}
    const shared = {id:"form:"+form.id, source:context?.source??"unspecified", occurredAt:context?.occurredAt??form.recordedAt,
      recordedAt:form.recordedAt, submissionId:form.id,...(context?.planReference?{planReference:context.planReference}:{}),...(context?.planLink?{planLink:context.planLink}:{})};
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
