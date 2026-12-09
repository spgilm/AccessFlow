import { validateTemplate, pruneAnswers, createSubmission, updateAnswer, schemaFingerprint } from "./conditionalForms.js";
import { conditionalFormTemplates } from "../data/conditionalFormTemplates.js";

const clone = value => JSON.parse(JSON.stringify(value));
const keyFor = template => template.id + ":" + template.version;
const validId = id => typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
export function emptyFormWorkspace() { return { templates: [], drafts: [], designerDraft:null }; }

// Custom templates are immutable published versions; a revision never changes
// historical submissions or the schema associated with an unfinished draft.
export function availableTemplates(workspace) {
  const latest = new Map();
  for (const t of [...conditionalFormTemplates, ...(workspace?.templates ?? [])]) {
    if (!latest.has(t.id) || latest.get(t.id).version < t.version) latest.set(t.id, t);
  }
  return [...latest.values()];
}
export function normalizeFormWorkspace(raw) {
  const result = emptyFormWorkspace(), keys = new Set();
  const reserved = new Set(conditionalFormTemplates.map(t => t.id));
  for (const t of Array.isArray(raw?.templates) ? raw.templates : []) {
    try {
      validateTemplate(t);
      if (reserved.has(t.id) || keys.has(keyFor(t)) || !t.questions.length) continue;
      result.templates.push(clone(t)); keys.add(keyFor(t));
    } catch { /* Invalid imported templates are not executable. */ }
  }
  const validTemplates = new Map([...conditionalFormTemplates,...result.templates].map(t=>[keyFor(t),t]));
  const draftKeys = new Set();
  for (const draft of Array.isArray(raw?.drafts) ? raw.drafts : []) {
    const template = validTemplates.get(draft?.templateKey);
    if (!template || draftKeys.has(draft.templateKey) || !validId(draft.id) ||
        !Number.isSafeInteger(draft.updatedAt) || draft.updatedAt < 0 ||
        !draft.answers || typeof draft.answers !== "object" || Array.isArray(draft.answers)) continue;
    // Only retain primitive input values and quantity input pairs. Incomplete
    // answers are allowed; required validation happens at submission.
    const rawAnswers = Object.fromEntries(Object.entries(draft.answers).filter(([,v]) =>
      typeof v === "string" || (typeof v === "number" && Number.isFinite(v)) ||
      (v && typeof v === "object" && typeof v.unit === "string" &&
        (typeof v.value === "string" || (typeof v.value === "number" && Number.isFinite(v.value))))));
    result.drafts.push({id:draft.id,templateKey:draft.templateKey,updatedAt:draft.updatedAt,...(Number.isSafeInteger(draft.revision)&&draft.revision>0?{revision:draft.revision}:{}),answers:pruneAnswers(template,rawAnswers)});
    draftKeys.add(draft.templateKey);
  }
  if(raw?.designerDraft) {
    try {result.designerDraft=validatedDesignerDraft(raw.designerDraft);} catch { /* Reject malformed draft structure. */ }
  }
  return result;
}
// Authoring drafts may contain unfinished labels; published templates may not.
function validatedDesignerDraft(candidate) {
  validateTemplate(candidate,{allowBlankLabels:true});
  if(conditionalFormTemplates.some(t=>t.id===candidate.id))throw Error("Copy a built-in template first");
  return clone(candidate);
}
export function saveDesignerDraft(workspace,candidate) {
  return {...workspace,designerDraft:validatedDesignerDraft(candidate)};
}
export function clearDesignerDraft(workspace) {
  return {...workspace,designerDraft:null};
}
export function publishTemplate(workspace, candidate, historical=[]) {
  validateTemplate(candidate);
  if (!candidate.questions.length) throw Error("Add at least one question");
  if (conditionalFormTemplates.some(t=>t.id===candidate.id)) throw Error("Create a custom copy of a built-in template");
  const previous = workspace.templates.filter(t=>t.id===candidate.id);
  const used=historical.filter(s=>s?.templateId===candidate.id&&Number.isSafeInteger(s.templateVersion)&&s.templateVersion>0).map(s=>s.templateVersion);
  const version = Math.max(0,...previous.map(t=>t.version),...used)+1;
  if(!Number.isSafeInteger(version))throw Error("No further template version is available");
  const next = clone({...candidate,version});
  return {...workspace,templates:[...workspace.templates,next],designerDraft:null};
}
export function findDraft(workspace,template) {
  return workspace.drafts.find(d=>d.templateKey===keyFor(template));
}
export function setDraftAnswer(workspace,template,{id,questionId,value,now}) {
  const saved=publishedTemplate(workspace,template),existing=findDraft(workspace,saved);
  if(!Number.isSafeInteger(now)||now<0||!validId(existing?.id??id))throw Error("Invalid draft metadata");
  const draft={id:existing?.id??id,templateKey:keyFor(saved),updatedAt:Math.max(now,existing?.updatedAt??0),revision:(existing?.revision??0)+1,
    answers:updateAnswer(saved,existing?.answers??{},questionId,value)};
  return {...workspace,drafts:[...workspace.drafts.filter(d=>d.templateKey!==draft.templateKey),draft]};
}
export function clearDraft(workspace,template,expected) {
  const draft=findDraft(workspace,template);
  if(expected&&(!draft||draft.id!==expected.id||draft.updatedAt!==expected.updatedAt||(draft.revision??0)!==(expected.revision??0)))return workspace;
  return {...workspace,drafts:workspace.drafts.filter(d=>d.templateKey!==keyFor(template))};
}
// Resolve the authoritative published schema by ID and version. Compare
// structural values without depending on JSON property insertion order.
export function publishedTemplate(workspace,template){
 const saved=[...conditionalFormTemplates,...workspace.templates].find(t=>keyFor(t)===keyFor(template));
 if(!saved||schemaFingerprint(saved)!==schemaFingerprint(template))throw Error("Published template version does not match. Reopen the saved form.");
 return saved;
}
export function submitProfileDraft(profile,template,{id,recordedAt,draftUpdatedAt,draftRevision,sessionContext}) {
  const workspace=normalizeFormWorkspace(profile.formWorkspace);
  // Idempotent replay is safe, including when the original template is no
  // longer selected. Reject altered schemas before using any draft answers.
  if((profile.formSubmissions??[]).some(s=>s.id===id))return profile;
  const saved=publishedTemplate(workspace,template),draft=findDraft(workspace,saved);
  if(draft&&draft.id!==id)return profile;
  if(draftUpdatedAt!==undefined&&draftUpdatedAt!==(draft?.updatedAt??null))throw Error("Draft changed. Review the current answers before submitting.");
  if(draftRevision!==undefined&&draftRevision!==(draft?.revision??0))throw Error("Draft changed. Review the current answers before submitting.");
  if(draft&&recordedAt<draft.updatedAt)throw Error("Submission cannot precede its draft");
  const submissionId=id;
  const submission=createSubmission(saved,draft?.answers??{},{id:submissionId,recordedAt,sessionContext});
  return {...profile,formWorkspace:clearDraft(workspace,saved),formSubmissions:[...(profile.formSubmissions??[]),submission]};
}
// Update by stable ID rather than array index; only the edited path is rebuilt.
export function editQuestion(questions,id,edit) {
  return questions.flatMap(q=>{
    if(q.id===id) { const next=edit(q); return next?[next]:[]; }
    if(q.type!=="choice") return [q];
    return [{...q,options:q.options.map(o=>o.questions?{...o,questions:editQuestion(o.questions,id,edit)}:o)}];
  });
}
export function makeQuestion(id,type="text") {
  const q={id,label:"New question",type,required:false};
  if(type==="choice")q.options=[{value:"yes",label:"Yes"},{value:"no",label:"No"}];
  if(type==="quantity")q.units=["mL","us_fl_oz"];
  return q;
}
