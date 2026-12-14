/** Read-only profile projection shared by Member and Staff Mode.
 * @param {object|null} selectedProfile Immutable selected profile snapshot.
 * @param {string} scheduleDate Editable schedule date, not documentation date.
 * @returns {object} Existing record references plus normalized preference objects.
 * No persistence, clock reads or mutation. Memoize by profile identity/date.
 */
import { getScheduleForDate } from "./scheduleDateHelpers.js";
import { getChoiceBoardItems } from "../data/choiceBoardItems.js";
import { getVisualLibraryItems } from "../data/visualLibrary.js";
import { getProgressGoals } from "../data/progressGoals.js";
import { getDisplaySettings } from "../data/displaySettings.js";
import { getTransitionSettings } from "../data/transitionSettings.js";
import { getReinforcementSettings } from "../data/reinforcementSettings.js";
import { getRegulationPlan } from "../data/regulationPlan.js";
import { getCommunicationSupportSettings } from "../data/communicationSupport.js";
import { getSelfAdvocacySupportSettings } from "../data/selfAdvocacySupport.js";
import { getLifeSkillsSettings } from "../data/lifeSkillsSettings.js";
import { getAboutMeProfile } from "../data/aboutMeProfile.js";
import { getAacExpansionSettings } from "../data/aacExpansion.js";

export function projectProfile(selectedProfile,scheduleDate){
  const activities = getScheduleForDate(selectedProfile, scheduleDate);
  const activityBank = selectedProfile?.activityBank ?? [];
  const choiceBoardItems = getChoiceBoardItems(selectedProfile);
  const visualLibrary = getVisualLibraryItems(selectedProfile);
  const progressGoals = getProgressGoals(selectedProfile);
  const supportEvents = selectedProfile?.supportEvents ?? [];
  const firstThenBoard = selectedProfile?.firstThenBoard ?? { firstChoiceId: "", thenChoiceId: "" };
  const displaySettings = getDisplaySettings(selectedProfile);
  const transitionSettings = getTransitionSettings(selectedProfile);
  const accessibilityReview = selectedProfile?.accessibilityReview ?? {};
  const reinforcementSettings = getReinforcementSettings(selectedProfile);
  const regulationPlan = getRegulationPlan(selectedProfile);
  const communicationSupportSettings = getCommunicationSupportSettings(selectedProfile);
  const selfAdvocacySupportSettings = getSelfAdvocacySupportSettings(selectedProfile);
  const lifeSkillsSettings = getLifeSkillsSettings(selectedProfile);
  const aboutMeProfile = getAboutMeProfile(selectedProfile);
  const aacExpansionSettings = getAacExpansionSettings(selectedProfile);
  const supportObservations = selectedProfile?.supportObservations ?? [];
  const checkIns = selectedProfile?.checkIns ?? [];
  const sessionNotes = selectedProfile?.sessionNotes ?? [];
  return {activities,activityBank,choiceBoardItems,visualLibrary,progressGoals,supportEvents,firstThenBoard,displaySettings,transitionSettings,accessibilityReview,reinforcementSettings,regulationPlan,communicationSupportSettings,selfAdvocacySupportSettings,lifeSkillsSettings,aboutMeProfile,aacExpansionSettings,supportObservations,checkIns,sessionNotes};
}
