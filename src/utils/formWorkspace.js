/** Profile-local pure workspace reducers. Callers persist returned state. */
import { validateTemplate, pruneAnswers, createSubmission, updateAnswer, schemaFingerprint } from "./conditionalForms.js";
import { conditionalFormTemplates } from "../data/conditionalFormTemplates.js";
import {assertFormObservationEligibility,normalizeObservationDraft,buildObservationContext} from "./formObservationContext.js";

// Clone JSON-compatible schema data to isolate versions.
const clone = value => JSON.parse(JSON.stringify(value));
// Identify a template by immutable ID/version.
const keyFor = template => template.id + ":" + template.version;
// Check accepted draft identifier syntax.
const validId = id => typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
// Create independent empty collections.
/** Create independent version/draft collections for one profile. */
export function emptyFormWorkspace() { return { templates: [], drafts: [], designerDraft:null }; }

// Custom templates are immutable published versions; a revision never changes
// historical submissions or the schema associated with an unfinished draft.
// Return latest version per ID in first-seen identity order.
/** Return built-in and custom published templates for this profile. */
export function availableTemplates(workspace) {
  const latest = new Map();
  // Visit all built-in and custom versions and retain highest version.
  for (const t of [...conditionalFormTemplates, ...(workspace?.templates ?? [])]) {
    if (!latest.has(t.id) || latest.get(t.id).version < t.version) latest.set(t.id, t);
  }
  return [...latest.values()];
}
// Return a normalized copy; invalid imports do not become executable.
/** Normalize persisted custom versions and drafts; preserve valid revision metadata, reject reserved identities and invalid schema/draft data. */
export function normalizeFormWorkspace(raw) {
  const result = emptyFormWorkspace(), keys = new Set();
  // Index reserved built-in identities.
  const reserved = new Set(conditionalFormTemplates.map(t => t.id));
  // Validate imported versions in source order, keeping first valid exact key.
  for (const t of Array.isArray(raw?.templates) ? raw.templates : []) {
    try {
      validateTemplate(t);
      if (reserved.has(t.id) || keys.has(keyFor(t)) || !t.questions.length) continue;
      result.templates.push(clone(t)); keys.add(keyFor(t));
    } catch { /* Invalid imported templates are not executable. */ }
  }
  // Index retained published versions by exact key.
  const validTemplates = new Map([...conditionalFormTemplates,...result.templates].map(t=>[keyFor(t),t]));
  const draftKeys = new Set();
  // Retain valid draft rows in source order without retargeting their versions.
  for (const draft of Array.isArray(raw?.drafts) ? raw.drafts : []) {
    const template = validTemplates.get(draft?.templateKey);
    if (!template || draftKeys.has(draft.templateKey) || !validId(draft.id) ||
        !Number.isSafeInteger(draft.updatedAt) || draft.updatedAt < 0 ||
        !draft.answers || typeof draft.answers !== "object" || Array.isArray(draft.answers)) continue;
    // Only retain primitive input values and quantity input pairs. Incomplete
    // answers are allowed; required validation happens at submission.
    // Filter input values to supported primitive or quantity pairs.
    const rawAnswers = Object.fromEntries(Object.entries(draft.answers).filter(([,v]) =>
      typeof v === "string" || (typeof v === "number" && Number.isFinite(v)) ||
      (v && typeof v === "object" && typeof v.unit === "string" &&
        (typeof v.value === "string" || (typeof v.value === "number" && Number.isFinite(v.value))))));
    // Invalid optional metadata blocks retaining that draft; import preview reports the excluded record.
    let observationDraft;
    try{if(draft.observationDraft!==undefined)observationDraft=normalizeObservationDraft(template,draft.observationDraft);}catch{continue;}
    result.drafts.push({id:draft.id,templateKey:draft.templateKey,updatedAt:draft.updatedAt,...(Number.isSafeInteger(draft.revision)&&draft.revision>0?{revision:draft.revision}:{}),answers:pruneAnswers(template,rawAnswers),...(observationDraft?{observationDraft}:{})});
    draftKeys.add(draft.templateKey);
  }
  if(raw?.designerDraft) {
    try {result.designerDraft=validatedDesignerDraft(raw.designerDraft);} catch { /* Reject malformed draft structure. */ }
  }
  return result;
}
// Authoring drafts may contain unfinished labels; published templates may not.
// Validate incomplete authoring structure and clone it; built-ins cannot be edited.
function validatedDesignerDraft(candidate) {
  validateTemplate(candidate,{allowBlankLabels:true});
  if(conditionalFormTemplates.some(t=>t.id===candidate.id))throw Error("Copy a built-in template first");
  return clone(candidate);
}
// Return workspace copy with validated designer draft.
/** Validate and retain an editable designer draft without publishing a version. */
export function saveDesignerDraft(workspace,candidate) {
  return {...workspace,designerDraft:validatedDesignerDraft(candidate)};
}
// Return workspace copy with designer draft cleared.
/** Explicitly discard the unpublished designer draft. */
export function clearDesignerDraft(workspace) {
  return {...workspace,designerDraft:null};
}
// Append an immutable version above saved and historical versions.
/** Validate a custom candidate, advance beyond saved and historical versions, and append a cloned schema; never reuse an old version. */
export function publishTemplate(workspace, candidate, historical=[]) {
  validateTemplate(candidate);
  if (!candidate.questions.length) throw Error("Add at least one question");
  if (conditionalFormTemplates.some(t=>t.id===candidate.id)) throw Error("Create a custom copy of a built-in template");
  // Select versions matching the candidate identity.
  const previous = workspace.templates.filter(t=>t.id===candidate.id);
  // Collect historical version numbers to prevent reuse.
  const used=historical.filter(s=>s?.templateId===candidate.id&&Number.isSafeInteger(s.templateVersion)&&s.templateVersion>0).map(s=>s.templateVersion);
  // Advance the largest saved or historical version.
  const version = Math.max(0,...previous.map(t=>t.version),...used)+1;
  if(!Number.isSafeInteger(version))throw Error("No further template version is available");
  const next = clone({...candidate,version});
  return {...workspace,templates:[...workspace.templates,next],designerDraft:null};
}
// Find the draft for exact schema identity.
/** Find the existing draft for the exact template ID/version. */
export function findDraft(workspace,template) {
  // Locate by stable version key.
  return workspace.drafts.find(d=>d.templateKey===keyFor(template));
}
// Validate published identity and advance draft revision and nondecreasing timestamp.
/** Apply one visible answer edit to the published version; prune hidden descendants and advance draft metadata. */
export function setDraftAnswer(workspace,template,{id,questionId,value,now}) {
  // Search built-ins and custom templates by stable key.
  const saved=publishedTemplate(workspace,template),existing=findDraft(workspace,saved);
  if(!Number.isSafeInteger(now)||now<0||!validId(existing?.id??id))throw Error("Invalid draft metadata");
  const draft={id:existing?.id??id,templateKey:keyFor(saved),updatedAt:Math.max(now,existing?.updatedAt??0),revision:(existing?.revision??0)+1,
    answers:updateAnswer(saved,existing?.answers??{},questionId,value),...(existing?.observationDraft?{observationDraft:existing.observationDraft}:{})};
  // Replace only the target version draft while preserving others.
  return {...workspace,drafts:[...workspace.drafts.filter(d=>d.templateKey!==draft.templateKey),draft]};
}
/** Edit or explicitly clear observation context on the exact version draft; preserve answers and advance the shared revision. */
/** Set or clear observation context on the exact version using expected draft identity/revision guards. */
export function setDraftObservation(workspace,template,{id,entry,now,expected}){
 const saved=publishedTemplate(workspace,template),existing=findDraft(workspace,saved);
 if(expected&&(expected.id!==(existing?.id??null)||expected.updatedAt!==(existing?.updatedAt??null)||expected.revision!==(existing?.revision??0)))throw Error("Draft changed. Review the current context before editing.");
 if(!Number.isSafeInteger(now)||now<0||!validId(existing?.id??id))throw Error("Invalid draft metadata");
 const draft={id:existing?.id??id,templateKey:keyFor(saved),updatedAt:Math.max(now,existing?.updatedAt??0),revision:(existing?.revision??0)+1,answers:existing?.answers??{},observationDraft:normalizeObservationDraft(saved,entry)};
 // Replace only this exact version; context-only drafts are valid unfinished records.
 return {...workspace,drafts:[...workspace.drafts.filter(d=>d.templateKey!==draft.templateKey),draft]};
}
// Clear the target draft only if expected metadata still matches.
/** Remove a specific version draft subject to the supplied expected-state guard. */
export function clearDraft(workspace,template,expected) {
  const draft=findDraft(workspace,template);
  if(expected&&(!draft||draft.id!==expected.id||draft.updatedAt!==expected.updatedAt||(draft.revision??0)!==(expected.revision??0)))return workspace;
  // Keep all drafts other than the specified version.
  return {...workspace,drafts:workspace.drafts.filter(d=>d.templateKey!==keyFor(template))};
}
// Resolve the authoritative published schema by ID and version. Compare
// structural values without depending on JSON property insertion order.
// Resolve exact published schema or throw on structural mismatch.
/** Require the exact published schema rather than trusting a caller-provided version. */
export function publishedTemplate(workspace,template){
 // Search built-ins and custom templates by stable key.
 const saved=[...conditionalFormTemplates,...workspace.templates].find(t=>keyFor(t)===keyFor(template));
 if(!saved||schemaFingerprint(saved)!==schemaFingerprint(template))throw Error("Published template version does not match. Reopen the saved form.");
 return saved;
}
// Append an explicit validated submission once, reject stale metadata and clear only its draft.
/** Create an immutable submitted record from the current profile draft. Require matching revision/time and observation context where applicable; duplicate submission IDs are idempotent. */
export function submitProfileDraft(profile,template,{id,recordedAt,draftUpdatedAt,draftRevision,sessionContext,observation}) {
  const workspace=normalizeFormWorkspace(profile.formWorkspace);
  // Idempotent replay is safe, including when the original template is no
  // longer selected. Reject altered schemas before using any draft answers.
  // Detect idempotent submission replay by ID.
  if((profile.formSubmissions??[]).some(s=>s.id===id))return profile;
  // Search built-ins and custom templates by stable key.
  const saved=publishedTemplate(workspace,template),draft=findDraft(workspace,saved);
  if(draft&&draft.id!==id)return profile;
  if(draftUpdatedAt!==undefined&&draftUpdatedAt!==(draft?.updatedAt??null))throw Error("Draft changed. Review the current answers before submitting.");
  if(draftRevision!==undefined&&draftRevision!==(draft?.revision??0))throw Error("Draft changed. Review the current answers before submitting.");
  if(draft&&recordedAt<draft.updatedAt)throw Error("Submission cannot precede its draft");
  // Persisted context is authoritative, including explicit clearing. Legacy callers without context retain compatibility.
  if(draft?.observationDraft!==undefined){
    if(draftUpdatedAt===undefined||draftRevision===undefined)throw Error("Review the current observation draft before submitting.");
    const retained=buildObservationContext(saved,draft.observationDraft,profile.carePlanRevisions,recordedAt);
    if(observation!==undefined&&JSON.stringify(observation)!==JSON.stringify(retained))throw Error("Observation context changed. Review the current draft.");
    observation=retained;
  }
  const submissionId=id;
  const submission=createSubmission(saved,draft?.answers??{},{id:submissionId,recordedAt,sessionContext,observation});
  assertFormObservationEligibility(profile,submission.observation,recordedAt);
  return {...profile,formWorkspace:clearDraft(workspace,saved),formSubmissions:[...(profile.formSubmissions??[]),submission]};
}
// Update by stable ID rather than array index; only the edited path is rebuilt.
// Recursively transform the identified question, returning a new tree.
/** Recursively edit the matching authored question while preserving other question identities. */
export function editQuestion(questions,id,edit) {
  // Traverse question order and preserve unaffected non-choice nodes.
  return questions.flatMap(q=>{
    if(q.id===id) { const next=edit(q); return next?[next]:[]; }
    if(q.type!=="choice") return [q];
    // Rebuild choice branches recursively without changing option order.
    return [{...q,options:q.options.map(o=>o.questions?{...o,questions:editQuestion(o.questions,id,edit)}:o)}];
  });
}
// Construct a fresh type-specific question default.
/** Create a question of the supported type with its supplied stable ID. */
export function makeQuestion(id,type="text") {
  const q={id,label:"New question",type,required:false};
  if(type==="choice")q.options=[{value:"yes",label:"Yes"},{value:"no",label:"No"}];
  if(type==="quantity")q.units=["mL","us_fl_oz"];
  return q;
}
