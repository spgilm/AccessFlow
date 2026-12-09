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

// Preview only; no source mutation, no replacement until the caller explicitly
// confirms a clean preview. Report counts for other normalized history and
// exact rejection reasons for submitted forms without echoing answer content.
export function inspectBackupImport(data){
 const ids=new Set();
 for(const p of data.profiles){
  if(!p||typeof p.id!=="string"||!p.id.trim()||ids.has(p.id))throw Error("Backup contains missing or duplicate member identifiers.");
  ids.add(p.id);
 }
 const imported=normalizeImportedBackupData(data),issues=[];
 const add=(member,category,count,reason)=>{if(count>0)issues.push({member,category,count,reason});};
 const compare=(member,category,raw,normalized)=>{
  if(raw!==undefined&&raw!==null&&!Array.isArray(raw)){add(member,category,1,"Invalid collection");return;}
  add(member,category,(raw?.length??0)-(normalized?.length??0),"Records excluded during validation");
 };
 for(const [i,p] of data.profiles.entries()){
  const n=imported.profiles[i],member=n.name;
  const forms=inspectSubmissions(p.formSubmissions,n.formWorkspace.templates);
  if(p.formSubmissions!=null&&!Array.isArray(p.formSubmissions))add(member,"Submitted forms",1,"Invalid collection");
  for(const issue of forms.issues)add(member,"Submitted forms",1,"Record "+(issue.index+1)+": "+issue.reason);
  compare(member,"Published form versions",p.formWorkspace?.templates,n.formWorkspace.templates);
  compare(member,"Unfinished form drafts",p.formWorkspace?.drafts,n.formWorkspace.drafts);
  if(p.formWorkspace?.designerDraft&&!n.formWorkspace.designerDraft)add(member,"Form designer draft",1,"Invalid draft");
  compare(member,"Care observations",p.careObservations,n.careObservations);
  compare(member,"Care review history",p.careReviewEvents,n.careReviewEvents);
  compare(member,"Care schedule revisions",p.careScheduleRevisions,n.careScheduleRevisions);
  compare(member,"Night charts",p.bedCheckNights,n.bedCheckNights);
  const sumEntries=nights=>(Array.isArray(nights)?nights:[]).reduce((sum,night)=>sum+(Array.isArray(night?.entries)?night.entries.length:0),0);
  add(member,"Bed-check entries",sumEntries(p.bedCheckNights)-sumEntries(n.bedCheckNights),"Observations or corrections excluded during validation");
  for(const [key,label] of [["measurements","Measurements"],["measurementCorrections","Measurement corrections"],["timers","Event timers"],["counters","Counters"],["containerPresets","Container presets"]])compare(member,label,p.tracking?.[key],n.tracking[key]);
  for(const original of Array.isArray(p.tracking?.measurements)?p.tracking.measurements:[]){
   const saved=n.tracking.measurements.find(m=>m.id===original?.id);
   if(saved&&original.recordedAt!==undefined&&saved.recordedAt===undefined)add(member,"Measurement timestamps",1,"Invalid recording time would be removed");
  }
  const countAdjustments=counters=>(Array.isArray(counters)?counters:[]).reduce((sum,c)=>sum+(Array.isArray(c?.adjustments)?c.adjustments.length:0),0);
  add(member,"Counter adjustments",countAdjustments(p.tracking?.counters)-countAdjustments(n.tracking.counters),"Adjustments excluded during validation");
 }
 return {imported,issues,excluded:issues.reduce((sum,i)=>sum+i.count,0)};
}
