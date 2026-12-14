/** Backup import normalization and read-only integrity review.
 * Input is untrusted, fictional backup data. Normalization fills supported legacy
 * defaults; it does NOT authorize a restore. inspectBackupImport compares source
 * rows against normalized rows and current history before explicit confirmation.
 * Diagnostics distinguish blocking changes from compatibility notices.
 * No file I/O, persistence or replacement happens in this module.
 */
import { normalizeTracking } from "./tracking.js";
import { inspectHistoricalFields, fieldLabels } from "./backupFieldIntegrity.js";
import { normalizeSubmissions, inspectSubmissions } from "./conditionalForms.js";
import { normalizeFormWorkspace } from "./formWorkspace.js";
import { normalizeCareReviewEvents } from "./careReviewEvents.js";
import {normalizeHandoffReviews} from "./handoffReview.js";
import {inspectHandoffReplacement} from "./handoffReplacement.js";
import {inspectHistoricalReplacement} from "./historicalReplacement.js";
import {savedDocumentationCollections,validSavedDocumentation,validDailyDocumentation} from "./documentationReplacement.js";
import { normalizeBedCheckNights,normalizeBedCheckPreference } from "./unitBedChecks.js";
import { normalizeCareObservations } from "./careObservations.js";
import {normalizeCarePlanRevisions,matchesCarePlanLink,eligibleCarePlans} from "./carePlanRegister.js";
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

/** Fill supported profile defaults while normalizing each domain independently. */
/** Normalize a single profile; keep stable IDs and independently validate each history domain. Returns a new profile, with retained source collections where applicable. */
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
    carePlanRevisions: normalizeCarePlanRevisions(profile.carePlanRevisions),
    careReviewEvents: normalizeCareReviewEvents({...profile,formSubmissions}),
    handoffReviews: normalizeHandoffReviews(profile),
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

/** Normalize an activity template without inventing activities. */
/** Build a supported activity template from its source ID/name/activities. Does not generate missing activities. */
export function normalizeImportedTemplate(template) {
  return {
    id: template.id,
    name: template.name || "Imported Template",
    description: template.description || "",
    activities: Array.isArray(template.activities) ? template.activities : [],
  };
}

/** Construct a normalized workspace payload; does not authorize restoration. */
/** Construct the portable workspace shape; caller must validate identities, review issues and confirm replacement. */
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
/**
 * Review normalized data against its source before any workspace replacement.
 * Return the candidate, blocking issues, compatibility notices and issue count.
 */
/** Accept parsed backup and optional current profile array. Return normalized candidate plus blocking and informational diagnostics; reject ambiguous identities before matching. Never commit the candidate. */
export function inspectBackupImport(data,{currentProfiles=[]}={}){
 const ids=new Set();
 // Reject ambiguous member identities before matching any historical records.
 for(const p of data.profiles){
  if(!p||typeof p.id!=="string"||!p.id.trim()||ids.has(p.id))throw Error("Backup contains missing or duplicate member identifiers.");
  ids.add(p.id);
 }
 const imported=normalizeImportedBackupData(data),issues=[],compatibility=[];
 // Informational compatibility notices never increment the blocking count.
 const notice=(member,category,reason)=>compatibility.push({member,category,reason});
 if(data.scheduleDate===undefined&&data.documentationDate)notice("Workspace","Schedule date","Legacy backup has no separate schedule date; documentation date will be used.");
 if(data.selectedProfileId&&!ids.has(data.selectedProfileId))throw Error("Backup selected member does not exist.");
 const templateIds=new Set();
 // Activity template IDs must also identify exactly one record.
 for(const t of data.templates){
  if(!t||typeof t.id!=="string"||!t.id.trim()||templateIds.has(t.id))throw Error("Backup contains missing or duplicate activity template identifiers.");
  templateIds.add(t.id);
 }
 // Ignore zero counts; each positive count becomes a blocking diagnostic.
 const add=(member,category,count,reason)=>{if(count>0)issues.push({member,category,count,reason});};
 // Compare an accepted record using the isolated historical-field policy.
 const compareFields=(member,category,raw,saved,position)=>{
  const {fields,compatibility:messages}=inspectHistoricalFields(category,raw,saved,position);
  // Publish informational differences separately from blocking changes.
  for(const message of messages)notice(member,category,message);
  if(fields.length)add(member,category,1,"Record "+position+": fields would change or be removed ("+fieldLabels(fields)+")");
 };
 // Validate collection shape, count exclusions, and compare accepted identities.
 const compare=(member,category,raw,normalized,{count=true,key="id",fields=true}={})=>{
  if(raw!==undefined&&raw!==null&&!Array.isArray(raw)){if(count)add(member,category,1,"Invalid collection");return;}
  if(count)add(member,category,(raw?.length??0)-(normalized?.length??0),"Records excluded during validation");
  if(!fields)return;
  const accepted=new Map((normalized??[]).map(r=>[r?.[key],r])),seen=new Set();
  // Match retained rows by identity, not by position after exclusions.
  for(const [i,row] of (raw??[]).entries()){
   const id=row?.[key],saved=accepted.get(id);
   if(!saved||seen.has(id))continue;
   seen.add(id);compareFields(member,category,row,saved,i+1);
  }
 };
 // Normalization preserves profile order, so pair each source with its candidate.
 for(const [i,p] of data.profiles.entries()){
  const n=imported.profiles[i],member=n.name;
  const forms=inspectSubmissions(p.formSubmissions,n.formWorkspace.templates);
  if(p.formSubmissions!=null&&!Array.isArray(p.formSubmissions))add(member,"Submitted forms",1,"Invalid collection");
  // Preserve exact schema/identity rejection reasons from submission validation.
  for(const issue of forms.issues)add(member,"Submitted forms",1,"Record "+(issue.index+1)+": "+issue.reason);
  const rejectedForms=new Set(forms.issues.map(i=>i.index));
  let acceptedIndex=0;
  // Advance the accepted cursor only for submissions not rejected by validation.
  for(const [index,row] of (Array.isArray(p.formSubmissions)?p.formSubmissions:[]).entries())if(!rejectedForms.has(index))compareFields(member,"Submitted forms",row,forms.submissions[acceptedIndex++],index+1);
  compare(member,"Published form versions",p.formWorkspace?.templates,n.formWorkspace.templates,{fields:false});
  // Match each exact version, never merely the template ID. Preserve category and all historical schema fields.
  for(const [index,row] of (Array.isArray(p.formWorkspace?.templates)?p.formWorkspace.templates:[]).entries()){
   const retained=n.formWorkspace.templates.find(t=>t.id===row?.id&&t.version===row?.version);
   if(retained)compareFields(member,"Published form versions",row,retained,index+1);
  }
  compare(member,"Unfinished form drafts",p.formWorkspace?.drafts,n.formWorkspace.drafts);
  if(p.formWorkspace?.designerDraft&&!n.formWorkspace.designerDraft)add(member,"Form designer draft",1,"Invalid draft");
  compare(member,"Care observations",p.careObservations,n.careObservations);
  compare(member,"Care plan revisions",p.carePlanRevisions,n.carePlanRevisions);
  // Keep orphaned snapshots visible; a conflicting retained identity must block replacement.
  // Check care rows and explicit descriptive forms with the same historical eligibility rule.
  const linkedRows=[...n.careObservations,...n.formSubmissions.filter(s=>s.observation).map(s=>({...s.observation,recordedAt:s.recordedAt}))];
  for(const row of linkedRows){
   if(!row.planLink)continue;
   const linked=n.carePlanRevisions.find(r=>r.id===row.planLink.id);
   const sameRevision=n.carePlanRevisions.find(r=>r.planId===row.planLink.planId&&r.revision===row.planLink.revision);
   if(!linked&&!sameRevision)notice(member,"Care plan links","Referenced revision absent; original link retained without retargeting.");
   else if(!matchesCarePlanLink(linked,row.planLink)||!eligibleCarePlans(n.carePlanRevisions,row.kind,row.occurredAt,row.recordedAt).some(r=>matchesCarePlanLink(r,row.planLink)))add(member,"Care plan links",1,"Stored link conflicts with retained revision or its original eligibility");
  }
  // Draft links may be stale, but a conflicting retained revision must not silently replace a selected snapshot.
  for(const draft of n.formWorkspace.drafts){
   const link=draft.observationDraft?.planLink;
   if(!link)continue;
   const retained=n.carePlanRevisions.find(r=>r.id===link.id||r.planId===link.planId&&r.revision===link.revision);
   if(!retained)notice(member,"Draft care plan links","Selected revision absent; retained draft link requires review before submission.");
   else if(!matchesCarePlanLink(retained,link))add(member,"Draft care plan links",1,"Draft selection conflicts with retained revision");
  }
  // Legacy support payloads are preserved verbatim; only ambiguous identities block restore.
  for(const [category,key] of savedDocumentationCollections)if(!validSavedDocumentation(p[key]))add(member,category,1,"Saved documentation has ambiguous or missing record identities");
  if(!validDailyDocumentation(p.documentationByDate))add(member,"Daily documentation",1,"Invalid date-keyed editable documentation");
  compare(member,"Care review history",p.careReviewEvents,n.careReviewEvents);
  compare(member,"Historical handoff reviews",p.handoffReviews,n.handoffReviews);
  compare(member,"Care schedule revisions",p.careScheduleRevisions,n.careScheduleRevisions);
  compare(member,"Night charts",p.bedCheckNights,n.bedCheckNights,{key:"date"});
  if(p.careSchedule!=null)compareFields(member,"Care schedule",p.careSchedule,n.careSchedule,1);
  if(p.bedCheckPreference!=null)compareFields(member,"Reusable bed-check preference",p.bedCheckPreference,n.bedCheckPreference,1);
  // Count nested bed-check entries separately from their containing charts.
  const sumEntries=nights=>(Array.isArray(nights)?nights:[]).reduce((sum,night)=>sum+(Array.isArray(night?.entries)?night.entries.length:0),0);
  add(member,"Bed-check entries",sumEntries(p.bedCheckNights)-sumEntries(n.bedCheckNights),"Observations or corrections excluded during validation");
  // Apply the same identity/count policy to each tracking collection.
  for(const [key,label] of [["measurements","Measurements"],["measurementCorrections","Measurement corrections"],["timers","Event timers"],["counters","Counters"],["containerPresets","Container presets"]])compare(member,label,p.tracking?.[key],n.tracking[key]);
  // Compare nested counter adjustments even when the counter itself survives.
  const countAdjustments=counters=>(Array.isArray(counters)?counters:[]).reduce((sum,c)=>sum+(Array.isArray(c?.adjustments)?c.adjustments.length:0),0);
  add(member,"Counter adjustments",countAdjustments(p.tracking?.counters)-countAdjustments(n.tracking.counters),"Adjustments excluded during validation");
 }
 const replacement=inspectHandoffReplacement(currentProfiles,imported.profiles);
 const historical=inspectHistoricalReplacement(currentProfiles,imported.profiles,normalizeImportedProfile);
 issues.push(...replacement.issues,...historical.issues);
 return {imported,issues,compatibility,replacement:replacement.summary,historicalReplacement:historical.summary,excluded:issues.reduce((sum,i)=>sum+i.count,0)};
}
