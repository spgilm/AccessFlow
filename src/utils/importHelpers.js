/**
 * Backup import normalization helpers that preserve profile data while filling missing defaults.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { normalizeTracking } from "./tracking.js";
import { normalizeSubmissions, inspectSubmissions } from "./conditionalForms.js";
import { normalizeFormWorkspace } from "./formWorkspace.js";
import { normalizeCareReviewEvents } from "./careReviewEvents.js";
import { normalizeBedCheckNights,normalizeBedCheckPreference } from "./unitBedChecks.js";
import { normalizeCareObservations } from "./careObservations.js";
import { normalizeCareSchedule,normalizeCareScheduleRevisions } from "./careSchedule.js";
import { getIndependenceSettings } from "../data/independenceSettings.js";
import { getDisplaySettings } from "../data/displaySettings.js";
import { normalizeSchedulesByDate } from "./scheduleDateHelpers.js";
import { defaultChoiceBoardItems } from "../data/choiceBoardItems.js";
import { defaultVisualLibraryItems } from "../data/visualLibrary.js";
import { defaultProgressGoals } from "../data/progressGoals.js";
import { getTransitionSettings } from "../data/transitionSettings.js";
import { getReinforcementSettings } from "../data/reinforcementSettings.js";
import { getRegulationPlan } from "../data/regulationPlan.js";
import { getCommunicationSupportSettings } from "../data/communicationSupport.js";
import { getSelfAdvocacySupportSettings } from "../data/selfAdvocacySupport.js";
import { getLifeSkillsSettings } from "../data/lifeSkillsSettings.js";
import { getAboutMeProfile } from "../data/aboutMeProfile.js";
import { getAacExpansionSettings } from "../data/aacExpansion.js";

export function normalizeImportedProfile(profile) {
  const formWorkspace=normalizeFormWorkspace(profile.formWorkspace);
  const formSubmissions=normalizeSubmissions(profile.formSubmissions,formWorkspace.templates);
  return {
    id: profile.id,
    name: profile.name || "Imported Profile",
    notes: profile.notes || "",
    activities: Array.isArray(profile.activities) ? profile.activities : [],
    activityBank: Array.isArray(profile.activityBank) ? profile.activityBank : [],
    choiceBoardItems: Array.isArray(profile.choiceBoardItems) && profile.choiceBoardItems.length > 0 ? profile.choiceBoardItems : defaultChoiceBoardItems,
    visualLibrary: Array.isArray(profile.visualLibrary) && profile.visualLibrary.length > 0 ? profile.visualLibrary : defaultVisualLibraryItems,
    progressGoals: Array.isArray(profile.progressGoals) ? profile.progressGoals : defaultProgressGoals,
    transitionSettings: getTransitionSettings(profile),
    reinforcementSettings: getReinforcementSettings(profile),
    regulationPlan: getRegulationPlan(profile),
    communicationSupportSettings: getCommunicationSupportSettings(profile),
    selfAdvocacySupportSettings: getSelfAdvocacySupportSettings(profile),
    lifeSkillsSettings: getLifeSkillsSettings(profile),
    aboutMeProfile: getAboutMeProfile(profile),
    aacExpansionSettings: getAacExpansionSettings(profile),
    checkIns: Array.isArray(profile.checkIns) ? profile.checkIns : [],
    sessionNotes: Array.isArray(profile.sessionNotes) ? profile.sessionNotes : [],
    accessibilityReview: profile.accessibilityReview && typeof profile.accessibilityReview === "object" ? profile.accessibilityReview : {},
    supportEvents: Array.isArray(profile.supportEvents) ? profile.supportEvents : [],
    supportObservations: Array.isArray(profile.supportObservations) ? profile.supportObservations : [],
    tracking: normalizeTracking(profile.tracking),
    formSubmissions,
    formWorkspace,
    careSelfReportEnabled: profile.careSelfReportEnabled === true,
    careObservations: normalizeCareObservations(profile.careObservations),
    careReviewEvents: normalizeCareReviewEvents({...profile,formSubmissions}),
    careSchedule: normalizeCareSchedule(profile.careSchedule),
    careScheduleRevisions: normalizeCareScheduleRevisions(profile.careScheduleRevisions),
    bedCheckNights: normalizeBedCheckNights(profile.bedCheckNights),
    bedCheckPreference: normalizeBedCheckPreference(profile.bedCheckPreference),
    schedulesByDate: normalizeSchedulesByDate(profile),
    firstThenBoard:
      profile.firstThenBoard && typeof profile.firstThenBoard === "object"
        ? profile.firstThenBoard
        : { firstChoiceId: "", thenChoiceId: "" },
    displaySettings: getDisplaySettings(profile),
    independenceSettings: getIndependenceSettings(profile),
    documentationByDate:
      profile.documentationByDate && typeof profile.documentationByDate === "object"
        ? profile.documentationByDate
        : {},
  };
}

export function normalizeImportedTemplate(template) {
  return {
    id: template.id,
    name: template.name || "Imported Template",
    description: template.description || "",
    activities: Array.isArray(template.activities) ? template.activities : [],
  };
}

export function normalizeImportedBackupData(data) {
  const validStudentModes = ["schedule", "firstThen", "builder"];

  return {
    profiles: data.profiles.map(normalizeImportedProfile),
    templates: data.templates.map(normalizeImportedTemplate),
    selectedProfileId: data.selectedProfileId || data.profiles[0]?.id || null,
    documentationDate: data.documentationDate || "",
    scheduleDate: data.scheduleDate || data.documentationDate || "",
    mode: data.mode === "staff" ? "staff" : "student",
    studentViewMode: validStudentModes.includes(data.studentViewMode)
      ? data.studentViewMode
      : "schedule",
  };
}

// Compare source-present historical fields. Added defaults remain compatible;
// object key order is irrelevant, array order (including revisions) is not.
// Do not disclose values or arbitrary imported keys in diagnostic messages.
function changedFields(raw,saved){
 if(raw===undefined)return false;
 if(raw===null||typeof raw!=="object")return raw!==saved;
 if(!saved||typeof saved!=="object"||Array.isArray(raw)!==Array.isArray(saved))return true;
 if(Array.isArray(raw))return raw.length!==saved.length||raw.some((v,i)=>changedFields(v,saved[i]));
 return Object.keys(raw).some(k=>changedFields(raw[k],saved[k]));
}
function changedTopFields(raw,saved){
 if(!raw||typeof raw!=="object"||!saved||typeof saved!=="object")return changedFields(raw,saved)?["record"]:[];
 return Object.keys(raw).filter(k=>changedFields(raw[k],saved[k]));
}
const knownFields=new Set(["id","templateId","templateVersion","template","answers","sessionContext","source","status","occurredAt","recordedAt","scheduledFor","notes","note","quantity","mealPercent","sleepMinutes","reviewer","reviewerAttribution","recordedBy","field","value","version","supersedes","originalSource","otherId","disposition","kind","originalValue","originalUnit","normalizedValue","normalizedUnit","dimension","measurementId","reason","staff","loaThroughEnd","start","end","interval","startAt","endAt","zone","createdAt","date","unit","entries","updatedAt","baselineCount","adjustments","count","label","startedAt","endedAt","capacity","templateKey","revision","shifts","bedCheckInterval","bedCheckShift"]);
function fieldLabels(fields){return [...new Set(fields.map(k=>knownFields.has(k)?k:"other field"))].join(", ");}
 // Preview only; no source mutation, no replacement until the caller explicitly
// confirms a clean preview. Report counts for other normalized history and
// exact rejection reasons for submitted forms without echoing answer content.
export function inspectBackupImport(data){
 const ids=new Set();
 for(const p of data.profiles){
  if(!p||typeof p.id!=="string"||!p.id.trim()||ids.has(p.id))throw Error("Backup contains missing or duplicate member identifiers.");
  ids.add(p.id);
 }
 const imported=normalizeImportedBackupData(data),issues=[],compatibility=[];
 const notice=(member,category,reason)=>compatibility.push({member,category,reason});
 if(data.scheduleDate===undefined&&data.documentationDate)notice("Workspace","Schedule date","Legacy backup has no separate schedule date; documentation date will be used.");
 if(data.selectedProfileId&&!ids.has(data.selectedProfileId))throw Error("Backup selected member does not exist.");
 const templateIds=new Set();
 for(const t of data.templates){
  if(!t||typeof t.id!=="string"||!t.id.trim()||templateIds.has(t.id))throw Error("Backup contains missing or duplicate activity template identifiers.");
  templateIds.add(t.id);
 }
 const add=(member,category,count,reason)=>{if(count>0)issues.push({member,category,count,reason});};
 const compareFields=(member,category,raw,saved,position)=>{
  let comparable=raw;
  if(category==="Unfinished form drafts"&&raw?.revision===0&&saved&&saved.revision===undefined){
   const {revision,...rest}=raw;comparable=rest;
   notice(member,category,"Record "+position+": legacy revision 0 is represented as an absent revision; both mean no prior edit revision.");
  }
  if(category==="Night charts"&&Array.isArray(raw?.entries)&&Array.isArray(saved?.entries)){
   const byId=new Map(saved.entries.map(e=>[e.id,e]));let equivalent=0;
   const entries=raw.entries.map(e=>{
    const accepted=byId.get(e?.id);
    if(e?.loaThroughEnd===false&&accepted&&accepted.loaThroughEnd===undefined){
     const {loaThroughEnd,...rest}=e;equivalent++;return rest;
    }
    return e;
   });
   if(equivalent){comparable={...raw,entries};notice(member,category,"Record "+position+": "+equivalent+" explicit false LOA range flags use the equivalent absent flag. No absence range or observation was added.");}
  }
  const fields=changedTopFields(comparable,saved);
  if(fields.length)add(member,category,1,"Record "+position+": fields would change or be removed ("+fieldLabels(fields)+")");
 };
 const compare=(member,category,raw,normalized,{count=true,key="id",fields=true}={})=>{
  if(raw!==undefined&&raw!==null&&!Array.isArray(raw)){if(count)add(member,category,1,"Invalid collection");return;}
  if(count)add(member,category,(raw?.length??0)-(normalized?.length??0),"Records excluded during validation");
  if(!fields)return;
  const accepted=new Map((normalized??[]).map(r=>[r?.[key],r])),seen=new Set();
  for(const [i,row] of (raw??[]).entries()){
   const id=row?.[key],saved=accepted.get(id);
   if(!saved||seen.has(id))continue;
   seen.add(id);compareFields(member,category,row,saved,i+1);
  }
 };
 for(const [i,p] of data.profiles.entries()){
  const n=imported.profiles[i],member=n.name;
  const forms=inspectSubmissions(p.formSubmissions,n.formWorkspace.templates);
  if(p.formSubmissions!=null&&!Array.isArray(p.formSubmissions))add(member,"Submitted forms",1,"Invalid collection");
  for(const issue of forms.issues)add(member,"Submitted forms",1,"Record "+(issue.index+1)+": "+issue.reason);
  const rejectedForms=new Set(forms.issues.map(i=>i.index));
  let acceptedIndex=0;
  for(const [index,row] of (Array.isArray(p.formSubmissions)?p.formSubmissions:[]).entries())if(!rejectedForms.has(index))compareFields(member,"Submitted forms",row,forms.submissions[acceptedIndex++],index+1);
  compare(member,"Published form versions",p.formWorkspace?.templates,n.formWorkspace.templates,{fields:false});
  compare(member,"Unfinished form drafts",p.formWorkspace?.drafts,n.formWorkspace.drafts);
  if(p.formWorkspace?.designerDraft&&!n.formWorkspace.designerDraft)add(member,"Form designer draft",1,"Invalid draft");
  compare(member,"Care observations",p.careObservations,n.careObservations);
  compare(member,"Care review history",p.careReviewEvents,n.careReviewEvents);
  compare(member,"Care schedule revisions",p.careScheduleRevisions,n.careScheduleRevisions);
  compare(member,"Night charts",p.bedCheckNights,n.bedCheckNights,{key:"date"});
  if(p.careSchedule!=null)compareFields(member,"Care schedule",p.careSchedule,n.careSchedule,1);
  if(p.bedCheckPreference!=null)compareFields(member,"Reusable bed-check preference",p.bedCheckPreference,n.bedCheckPreference,1);
  const sumEntries=nights=>(Array.isArray(nights)?nights:[]).reduce((sum,night)=>sum+(Array.isArray(night?.entries)?night.entries.length:0),0);
  add(member,"Bed-check entries",sumEntries(p.bedCheckNights)-sumEntries(n.bedCheckNights),"Observations or corrections excluded during validation");
  for(const [key,label] of [["measurements","Measurements"],["measurementCorrections","Measurement corrections"],["timers","Event timers"],["counters","Counters"],["containerPresets","Container presets"]])compare(member,label,p.tracking?.[key],n.tracking[key]);
  const countAdjustments=counters=>(Array.isArray(counters)?counters:[]).reduce((sum,c)=>sum+(Array.isArray(c?.adjustments)?c.adjustments.length:0),0);
  add(member,"Counter adjustments",countAdjustments(p.tracking?.counters)-countAdjustments(n.tracking.counters),"Adjustments excluded during validation");
 }
 return {imported,issues,compatibility,excluded:issues.reduce((sum,i)=>sum+i.count,0)};
}
