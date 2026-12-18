/**
 * Student display/accessibility settings.
 *
 * These settings let staff adapt Student Mode for different access needs.
 * The same student can use a very simple interface, a communication-board-only
 * interface, a First/Then-only interface, or the full advanced workflow.
 */
export const defaultDisplaySettings = {
  interfaceLevel: "standard",
  studentModeLayout: "tabs",
  studentPanelLayout: "grouped",
  touchSize: "standard",
  textDisplay: "iconsAndWords",
  visualPreference: "balanced",
  studentNavigationPreset: "core",
  showProfileTab: false,
  showScheduleTab: true,
  showChooseTab: false,
  showMakeTab: false,
  showChoiceBoardTab: true,
  showHelpTab: true,
  showRelaxTab: true,
  showGamesTab: true,
  showGuidedScheduleBuilder: true,
  showAboutMePanel: true,
  showWords: true,
  showProgress: true,
  showStepNumbers: true,
  // Defaults to one step at a time, not the full list, so a new/unconfigured
  // member isn't shown every step of a task at once. Staff can switch this
  // back to "Show all steps" per member in Member Display Settings.
  singleStepByDefault: true,
  showSpokenStepInstructions: false,
  showPromptControls: true,
  showTimers: true,
  showMemberPractice: true,
  showMemberPlayLab: true,
  compactMemberNavigation: false,
  memberLargeText: false,
  memberSpaciousLayout: false,
  showScheduleDate: true,
  showCheckIn: true,
  showRewardBoard: true,
  showSupportButtons: true,
  showBreakPlan: true,
  showTransitionSupports: true,
  showPainBodyPanel: true,
  showSensoryPanel: true,
  showRegulationPathway: true,
  showWaitingSupport: true,
  showYesNoPanel: true,
  showHelpRequestBuilder: true,
  showDecisionSupport: true,
  showStuckPathway: true,
  showScheduleChangeRequest: true,
  showCommunityAccessPanel: true,
  showVocationalTaskPanel: true,
  showActivityPrepPanel: true,
  showActivityReflectionPanel: true,
  showTryAgainLaterPanel: true,
  showCalmScreenPanel: true,
  showCommunicationRepairPanel: true,
  showSwitchScannerPanel: true,
  showCoreWordsPanel: true,
  showQuickPhrasesPanel: true,
  showFeelingsIntensityPanel: true,
  showSocialScriptsPanel: true,
  reducedChoiceMode: false,
  eyeGazeFriendly: false,
  showBoardActivitySection: true,
  showStudentToolSummary: true,
  reduceMotion: false,
  switchScanSpeed: 1500,
  switchDwellMs: 0,
  switchManualOnly: false,
  easyReadCommunication: false,
  communicationPartnerPreference: "unset",
  additionalPartnerPreferences: [],
  confirmBeforeMajorActions: true,
  playAudioFeedback: false,
  defaultStudentView: "schedule",
};

/** Merge profile preferences with legacy-compatible defaults. */
export function getDisplaySettings(profile) {
  return {
    ...defaultDisplaySettings,
    ...(profile?.displaySettings ?? {}),
  };
}

export const studentNavigationPresets = [
  {
    id: "core",
    label: "Core: Schedule, Add, Talk, Help, Calm, Play",
    description: "Default layout with schedule-building, communication, support, calm, and play visible.",
    tabs: ["schedule", "choose", "board", "help", "relax", "games"],
  },
  {
    id: "simple",
    label: "Simple: Schedule, Help, Calm",
    description: "Lowest-clutter layout for students who need fewer choices.",
    tabs: ["schedule", "help", "relax"],
  },
  {
    id: "communication",
    label: "Communication: Talk, Help, Calm, Schedule",
    description: "Prioritizes communication and support tools.",
    tabs: ["board", "help", "relax", "schedule"],
  },
  {
    id: "builder",
    label: "Builder: Schedule, Choose, Make, Help",
    description: "For students practicing schedule planning and autonomy.",
    tabs: ["schedule", "choose", "make", "help"],
  },
  {
    id: "full",
    label: "Full: Me, Schedule, Choose, Make, Talk, Help, Calm, Games",
    description: "Shows the complete advanced Student Mode.",
    tabs: ["profile", "schedule", "choose", "make", "board", "help", "relax", "games"],
  },
  {
    id: "custom",
    label: "Custom toggles",
    description: "Uses the individual tab visibility checkboxes.",
    tabs: [],
  },
];

const studentTabDefinitions = {
  profile: { id: "profile", label: "Me" },
  schedule: { id: "schedule", label: "Schedule" },
  choose: { id: "choose", label: "Add" },
  make: { id: "make", label: "Make" },
  board: { id: "board", label: "Talk" },
  help: { id: "help", label: "Help" },
  relax: { id: "relax", label: "Calm" },
  games: { id: "games", label: "Play" },
};

/** Resolve a preset's routes without inventing unavailable tools. */
function buildTabsFromPreset(presetId, settings) {
  const preset = studentNavigationPresets.find((item) => item.id === presetId);

  if (!preset || preset.id === "custom") {
    return null;
  }

  return preset.tabs
    .filter((tabId) => tabId !== "make" || settings.interfaceLevel !== "simple")
    .map((tabId) => studentTabDefinitions[tabId])
    .filter(Boolean);
}

/** Derive the permitted navigation from the current member's settings. */
export function resolveStudentTabs(displaySettings) {
  const settings = {
    ...defaultDisplaySettings,
    ...(displaySettings ?? {}),
  };

  if (settings.studentModeLayout === "boardOnly") {
    return [{ id: "board", label: "Talk" }];
  }

  if (settings.studentModeLayout === "firstThenOnly") {
    return [{ id: "schedule", label: "First / Then" }];
  }

  const presetTabs = buildTabsFromPreset(settings.studentNavigationPreset, settings);

  if (presetTabs) {
    return presetTabs;
  }

  if (settings.interfaceLevel === "simple") {
    return [
      settings.showScheduleTab !== false ? studentTabDefinitions.schedule : null,
      settings.showChoiceBoardTab !== false ? studentTabDefinitions.board : null,
      settings.showHelpTab !== false ? studentTabDefinitions.help : null,
      settings.showRelaxTab !== false ? studentTabDefinitions.relax : null,
    ].filter(Boolean);
  }

  return [
    settings.showProfileTab !== false ? studentTabDefinitions.profile : null,
    settings.showScheduleTab !== false ? studentTabDefinitions.schedule : null,
    settings.showChooseTab !== false ? studentTabDefinitions.choose : null,
    settings.showMakeTab !== false && settings.interfaceLevel !== "simple" ? studentTabDefinitions.make : null,
    settings.showChoiceBoardTab !== false ? studentTabDefinitions.board : null,
    settings.showHelpTab !== false ? studentTabDefinitions.help : null,
    settings.showRelaxTab !== false ? studentTabDefinitions.relax : null,
    settings.showGamesTab !== false ? studentTabDefinitions.games : null,
  ].filter(Boolean);
}

/** Choose the initial route from the resolved member navigation. */
export function resolveInitialStudentTab(displaySettings) {
  const settings = {
    ...defaultDisplaySettings,
    ...(displaySettings ?? {}),
  };

  if (settings.studentModeLayout === "boardOnly") {
    return "board";
  }

  if (settings.studentModeLayout === "firstThenOnly") {
    return "schedule";
  }

  if (settings.defaultStudentView === "today") {
    return "schedule";
  }

  return settings.defaultStudentView || "schedule";
}

// A member must not lose both the meaningful label and the visual cue.
// Explicit label-only preferences win over conflicting legacy icon-only flags.
// Resolve at render time so imported preferences remain intact.
/** Resolve the effective text/visual mode before rendering controls. */
export function effectiveTextDisplay(displaySettings) {
  const settings = { ...defaultDisplaySettings, ...(displaySettings ?? {}) };
  if (settings.visualPreference === "labelsOnly" || settings.textDisplay === "wordsOnly") return "wordsOnly";
  if (settings.textDisplay === "iconsOnly" || settings.showWords === false) return "iconsOnly";
  return "iconsAndWords";
}

/** Respect the member's configured text preference. */
export function shouldShowText(displaySettings) {
  return effectiveTextDisplay(displaySettings) !== "iconsOnly";
}

/** Respect the member's configured visual preference. */
export function shouldShowVisuals(displaySettings) {
  return effectiveTextDisplay(displaySettings) !== "wordsOnly";
}
