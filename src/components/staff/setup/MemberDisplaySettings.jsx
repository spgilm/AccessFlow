/** Controlled staff fieldset for member display preferences. Receives normalized
 * preferences and explicit patch callbacks. Presets merge with current settings;
 * they do not reset unrelated individualized preferences or alter historical data.
 */
import {studentNavigationPresets} from "../../../data/displaySettings.js";
import PreferencePreview from "../../shared/PreferencePreview.jsx";
import AdditionalPartnerPreferences from "../../shared/AdditionalPartnerPreferences.jsx";
import {visualPreferenceOptions} from "../../../utils/visualPreferences.js";
import {memberAccessPreferences,scanSpeedOptions,partnerOptions} from "../../../utils/memberAccessPreferences.js";
import {dwellDelay,dwellOptions} from "../../../utils/dwellSelection.js";

export default function MemberDisplaySettings({displaySettings,selectedProfile,onUpdateProfile,updateDisplaySetting}){
 const access=memberAccessPreferences(displaySettings);
 return (
 <fieldset className="independence-settings display-settings">
  <legend>Student display and access settings</legend>
  <p className="field-help">
    These options control what the student/client sees and how large/simple the interface feels.
  </p>

  <PreferencePreview displaySettings={displaySettings}/>

  <label>
    Student experience level
    <select
      value={displaySettings.interfaceLevel}
      onChange={(event) => {
        const level = event.target.value;
        const preset =
          level === "simple"
            ? {
                interfaceLevel: "simple",
                studentModeLayout: "tabs",
                studentPanelLayout: "minimal",
                defaultStudentView: "schedule",
                studentNavigationPreset: "simple",
                showChooseTab: false,
                showMakeTab: false,
                showChoiceBoardTab: true,
                showHelpTab: true,
                showProgress: false,
                showPromptControls: false,
                showStepNumbers: false,
                showScheduleDate: false,
                showCheckIn: true,
                showRewardBoard: true,
                showSupportButtons: true,
                showBreakPlan: true,
                showTransitionSupports: false,
                showBoardActivitySection: false,
                touchSize: "large",
              }
            : level === "advanced"
              ? {
                  interfaceLevel: "advanced",
                  studentModeLayout: "tabs",
                  studentPanelLayout: "open",
                  defaultStudentView: "schedule",
                  studentNavigationPreset: "full",
                  showChooseTab: true,
                  showMakeTab: true,
                  showChoiceBoardTab: true,
                  showHelpTab: true,
                  showProgress: true,
                  showPromptControls: true,
                  showStepNumbers: true,
                  showScheduleDate: true,
                  showCheckIn: true,
                  showRewardBoard: true,
                  showSupportButtons: true,
                  showBreakPlan: true,
                  showTransitionSupports: true,
                  showBoardActivitySection: true,
                  touchSize: "standard",
                }
              : {
                  interfaceLevel: "standard",
                  studentModeLayout: "tabs",
                  studentPanelLayout: "grouped",
                  defaultStudentView: "schedule",
                  studentNavigationPreset: "core",
                  showChooseTab: false,
                  showMakeTab: false,
                  showChoiceBoardTab: true,
                  showHelpTab: true,
                  showProgress: true,
                  showPromptControls: false,
                  showStepNumbers: true,
                  showScheduleDate: true,
                  showCheckIn: false,
                  showRewardBoard: true,
                  showSupportButtons: true,
                  showBreakPlan: true,
                  showTransitionSupports: true,
                  showBoardActivitySection: false,
                  touchSize: "large",
                };

        onUpdateProfile(selectedProfile.id, {
          displaySettings: {
            ...displaySettings,
            ...preset,
          },
        });
      }}
    >
      <option value="simple">Simple</option>
      <option value="standard">Standard</option>
      <option value="advanced">Advanced</option>
    </select>
  </label>

  <label>
    Student mode layout
    <select
      value={displaySettings.studentModeLayout}
      onChange={(event) => updateDisplaySetting("studentModeLayout", event.target.value)}
    >
      <option value="tabs">Tabs</option>
      <option value="boardOnly">Board only</option>
      <option value="firstThenOnly">First / Then only</option>
    </select>
  </label>

  <label>
    Student navigation preset
    <select
      value={displaySettings.studentNavigationPreset ?? "core"}
      onChange={(event) => updateDisplaySetting("studentNavigationPreset", event.target.value)}
      disabled={displaySettings.studentModeLayout !== "tabs"}
    >
      {studentNavigationPresets.map((preset) => (
        <option key={preset.id} value={preset.id}>
          {preset.label}
        </option>
      ))}
    </select>
    <small className="field-help">
      Use Core for the normal default. Play stays visible, while Me/Make/extra builder tools stay hidden unless needed.
    </small>
  </label>

  <div className="staff-preview-note play-access-helper" aria-label="Play tab access helper">
    <strong>Need the Play tab?</strong>
    <span>
      Use the Core preset to show Schedule, Add, Talk, Help, Calm, and Play. If a student is on Simple or Custom, Play may be hidden.
    </span>
    <div className="row-actions">
      <button
        type="button"
        className="secondary-button"
        onClick={() =>
          onUpdateProfile(selectedProfile.id, {
            displaySettings: {
              ...displaySettings,
              studentModeLayout: "tabs",
              studentNavigationPreset: "core",
              showGamesTab: true,
              defaultStudentView: "schedule",
            },
          })
        }
      >
        Enable Play tab
      </button>
    </div>
  </div>

  <label>
    Student panel layout
    <select
      value={displaySettings.studentPanelLayout ?? "grouped"}
      onChange={(event) => updateDisplaySetting("studentPanelLayout", event.target.value)}
    >
      <option value="open">Open panels</option>
      <option value="grouped">Grouped panels</option>
      <option value="minimal">Minimal collapsed panels</option>
    </select>
  </label>

  <label>
    Default student screen
    <select
      value={displaySettings.defaultStudentView}
      onChange={(event) => updateDisplaySetting("defaultStudentView", event.target.value)}
      disabled={displaySettings.studentModeLayout !== "tabs"}
    >
      <option value="profile">Me</option>
      <option value="schedule">Schedule</option>
      <option value="choose">Add</option>
      <option value="make">Make</option>
      <option value="board">Talk</option>
      <option value="help">Help</option>
      <option value="relax">Calm</option>
      <option value="games">Play</option>
    </select>
  </label>

  <label>
    Touch size
    <select
      value={displaySettings.touchSize}
      onChange={(event) => updateDisplaySetting("touchSize", event.target.value)}
    >
      <option value="standard">Standard</option>
      <option value="large">Large</option>
      <option value="extraLarge">Extra large</option>
    </select>
  </label>

  <label>
    Text and visual display
    <select
      value={displaySettings.textDisplay}
      onChange={(event) => {
        const textDisplay = event.target.value;

        onUpdateProfile(selectedProfile.id, {
          displaySettings: {
            ...displaySettings,
            textDisplay,
            showWords: textDisplay !== "iconsOnly",
          },
        });
      }}
    >
      <option value="iconsAndWords">Icons and words</option>
      <option value="iconsOnly">Icons only</option>
      <option value="wordsOnly">Words only</option>
    </select>
  </label>

  <label>
    Visual preference
    <select
      value={displaySettings.visualPreference ?? "balanced"}
      onChange={(event) => updateDisplaySetting("visualPreference", event.target.value)}
    >
      {visualPreferenceOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <small className="field-help">
      Labels only takes priority over Icons only so activities never lose both cues. The original settings are retained. Labels remain the read-aloud and event-log text.
    </small>
  </label>

  <label>
    Preferred scan speed
    <select value={access.switchScanSpeed} onChange={event=>updateDisplaySetting("switchScanSpeed",Number(event.target.value))}>
      {scanSpeedOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
  <label>
    Hover to highlight (dwell)
    <select value={dwellDelay(displaySettings)} onChange={event=>updateDisplaySetting("switchDwellMs",Number(event.target.value))}>
      {dwellOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
  <label>
    Communication partner preference
    <select value={access.communicationPartnerPreference} onChange={event=>updateDisplaySetting("communicationPartnerPreference",event.target.value)}>
      {partnerOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
  <AdditionalPartnerPreferences displaySettings={displaySettings} onChange={updateDisplaySetting}/>
  {[
    ["reduceMotion", "Reduce motion"],
    ["switchManualOnly", "Manual scanning only"],
    ["easyReadCommunication", "Use short communication instructions"],
    ["confirmBeforeMajorActions", "Confirm before major actions"],
    ["playAudioFeedback", "Play audio feedback"],
    ["showProgress", "Show progress bar"],
    ["showScheduleDate", "Show schedule date"],
    ["showCheckIn", "Show student check-in"],
    ["showRewardBoard", "Show reward board"],
    ["showSupportButtons", "Show support buttons"],
    ["showBreakPlan", "Show break plan"],
    ["showTransitionSupports", "Show transition supports"],
    ["showPainBodyPanel", "Show pain/body communication"],
    ["showSensoryPanel", "Show sensory requests"],
    ["showRegulationPathway", "Show regulation pathway"],
    ["showWaitingSupport", "Show waiting support"],
    ["showYesNoPanel", "Show yes/no/maybe board"],
    ["showHelpRequestBuilder", "Show help request builder"],
    ["showDecisionSupport", "Show decision support"],
    ["showStuckPathway", "Show stuck pathway"],
    ["showScheduleChangeRequest", "Show schedule change request"],
    ["showCommunityAccessPanel", "Show community access cards"],
    ["showVocationalTaskPanel", "Show vocational task mode"],
    ["showActivityPrepPanel", "Show activity prep"],
    ["showActivityReflectionPanel", "Show activity reflection"],
    ["showTryAgainLaterPanel", "Show try-again-later tool"],
    ["showCalmScreenPanel", "Show calm screen"],
    ["showCommunicationRepairPanel", "Show communication repair"],
    ["showSwitchScannerPanel", "Show switch scanning prototype"],
    ["showCoreWordsPanel", "Show core words board"],
    ["showQuickPhrasesPanel", "Show quick phrases board"],
    ["showFeelingsIntensityPanel", "Show feelings intensity board"],
    ["showSocialScriptsPanel", "Show social scripts board"],
    ["reducedChoiceMode", "Reduced choice / calm-first mode"],
    ["eyeGazeFriendly", "Eye-gaze friendly spacing"],
    ["showBoardActivitySection", "Show activities section on Board"],
    ["showStudentToolSummary", "Show student settings summary"],
    ["showProfileTab", "Show Me tab"],
    ["showScheduleTab", "Show Schedule tab"],
    ["showChooseTab", "Show Add tab"],
    ["showMakeTab", "Show Make tab"],
    ["showChoiceBoardTab", "Show Talk tab"],
    ["showHelpTab", "Show Help tab"],
    ["showRelaxTab", "Show Calm tab"],
    ["showGamesTab", "Show Play tab"],
    ["showGuidedScheduleBuilder", "Show guided schedule builder"],
    ["showAboutMePanel", "Show About Me profile"],
    ["showStepNumbers", "Show step numbers"],
    ["singleStepByDefault", "Prefer one step at a time"],
    ["showSpokenStepInstructions", "Offer spoken step instructions (member starts playback)"],
    ["showPromptControls", "Show support-level controls"],
    ["showTimers", "Show timers"],
    ["showMemberPractice", "Offer everyday practice activities in Play"],
    ["showMemberPlayLab", "Offer interactive play worlds"],
    ["compactMemberNavigation", "Keep extra Member Mode tools under More things to do"],
    ["memberLargeText", "Use larger Member Mode text"],
    ["memberSpaciousLayout", "Give Member Mode controls more space"],
  ].map(([settingName, label]) => (
    <label key={settingName} className="checkbox-row">
      <input
        type="checkbox"
        checked={displaySettings[settingName]}
        onChange={(event) => updateDisplaySetting(settingName, event.target.checked)}
      />
      <span>
        <strong>{label}</strong>
      </span>
    </label>
  ))}
</fieldset>
 );
}
