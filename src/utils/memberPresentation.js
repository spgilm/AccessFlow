/** Derive CSS classes and section visibility from member preferences.
 * False-only checks preserve defaults for older profiles. Visibility is not
 * permission to record consent or force participation.
 * @param {object|undefined} displaySettings Member preferences.
 * @returns {object} Presentation flags, with no side effects.
 */
import {effectiveTextDisplay} from "../data/displaySettings.js";
import {getVisualPreferenceClass} from "./visualPreferences.js";
import {memberReadingPreferences} from "./memberReadingPreferences.js";

export function memberPresentation(displaySettings){
  const isSimpleMode = displaySettings?.interfaceLevel === "simple";
  const isFirstThenOnly = displaySettings?.studentModeLayout === "firstThenOnly";
  const reading=memberReadingPreferences(displaySettings);
  const studentFlowClasses = [
    "student-flow",
    "v13-student-flow",
    `af-member-reading-${reading.textSize}`,
    `af-member-density-${reading.density}`,
    `student-level-${displaySettings?.interfaceLevel ?? "standard"}`,
    `student-layout-${displaySettings?.studentModeLayout ?? "tabs"}`,
    `student-touch-${displaySettings?.touchSize ?? "standard"}`,
    `student-text-${effectiveTextDisplay(displaySettings)}`,
    getVisualPreferenceClass(displaySettings),
    `student-panel-layout-${displaySettings?.studentPanelLayout ?? "grouped"}`,
    displaySettings?.reduceMotion ? "student-reduce-motion" : "",
    displaySettings?.reducedChoiceMode ? "student-reduced-choice-mode" : "",
    displaySettings?.eyeGazeFriendly ? "student-eye-gaze-friendly" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const studentPanelLayout = displaySettings?.studentPanelLayout ?? "grouped";
  const hasSupportTools =
    displaySettings?.showSupportButtons !== false ||
    displaySettings?.showBreakPlan !== false ||
    displaySettings?.showTransitionSupports !== false;
  const hasCommunicationTools =
    displaySettings?.showPainBodyPanel !== false ||
    displaySettings?.showSensoryPanel !== false ||
    displaySettings?.showRegulationPathway !== false ||
    displaySettings?.showWaitingSupport !== false;
  const hasSelfAdvocacyTools =
    displaySettings?.showYesNoPanel !== false ||
    displaySettings?.showHelpRequestBuilder !== false ||
    displaySettings?.showDecisionSupport !== false ||
    displaySettings?.showStuckPathway !== false ||
    displaySettings?.showScheduleChangeRequest !== false;
  const hasHelpTools = hasSupportTools || hasSelfAdvocacyTools;
  const hasLifeSkillsTools =
    displaySettings?.showCommunityAccessPanel !== false ||
    displaySettings?.showVocationalTaskPanel !== false;
  const hasActivityReadinessTools =
    displaySettings?.showActivityPrepPanel !== false ||
    displaySettings?.showActivityReflectionPanel !== false ||
    displaySettings?.showTryAgainLaterPanel !== false;
  const hasAlternativeAccessTools =
    displaySettings?.showCommunicationRepairPanel !== false ||
    displaySettings?.showSwitchScannerPanel !== false;
  const hasAacExpansionTools =
    displaySettings?.showCoreWordsPanel !== false ||
    displaySettings?.showQuickPhrasesPanel !== false ||
    displaySettings?.showFeelingsIntensityPanel !== false ||
    displaySettings?.showSocialScriptsPanel !== false;
  return {isSimpleMode,isFirstThenOnly,studentFlowClasses,studentPanelLayout,hasSupportTools,hasCommunicationTools,hasSelfAdvocacyTools,hasHelpTools,hasLifeSkillsTools,hasActivityReadinessTools,hasAlternativeAccessTools,hasAacExpansionTools};
}
