/**
 * Backup import normalization helpers that preserve profile data while filling missing defaults.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { normalizeTracking } from "./tracking.js";
import { normalizeSubmissions } from "./conditionalForms.js";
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
