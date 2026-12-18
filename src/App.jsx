/** Application composition root. Owns selected member, dates, shared workspace records and UI mode. Domain hooks own commands; pure helpers derive reports. Admission precedes authenticated mount; storage authorization belongs to useLocalStorage. Preserve immutable profile transitions shared by both workspaces. */
import WorkspaceHeader from "./components/app/WorkspaceHeader.jsx";
import { lazy, Suspense, useMemo, useState } from "react";
import ModeToggle from "./components/app/ModeToggle.jsx";
import {projectProfile} from "./utils/profileProjection.js";
import { trackingForProfile } from "./utils/tracking.js";
import { appendCareReviewEvent } from "./utils/careReviewEvents.js";
import {appendHandoffReview,handoffReviewMatches} from "./utils/handoffReview.js";
import {reviewSessionContext} from "./utils/reviewSessionContext.js";
import {saveUnitNight,appendBedCheck,saveUnitRoster} from "./utils/unitBedChecks.js";
import { appendCareObservation } from "./utils/careObservations.js";
import { normalizeFormWorkspace, submitProfileDraft } from "./utils/formWorkspace.js";
import StaffAuthGate from "./components/app/StaffAuthGate.jsx";
import { canOpenStaff, deploymentMode } from "./utils/deploymentMode.js";
import { starterProfiles } from "./data/starterProfiles.js";
import { getIndependenceSettings } from "./data/independenceSettings.js";
import { getDisplaySettings } from "./data/displaySettings.js";
import {updateMemberAccessPreference} from "./utils/memberAccessPreferences.js";
import { getStaffSecurity } from "./data/securitySettings.js";
import { getRolePermissions } from "./data/rolePermissions.js";
import { buildHandoffReport } from "./utils/handoffReport.js";
import { analyzeWorkspaceData } from "./utils/dataHealth.js";
import { starterTemplates } from "./data/starterTemplates.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import { useThemeEffect } from "./hooks/useThemeEffect.js";
import { useReadAloudEffect } from "./hooks/useReadAloudEffect.js";
import { useLegacyStudentViewMigration } from "./hooks/useLegacyStudentViewMigration.js";
import { useSupabaseSessionEffect } from "./hooks/useSupabaseSessionEffect.js";
import { useWorkspaceDirtyState } from "./hooks/useWorkspaceDirtyState.js";
import { useScheduleCopyActions } from "./hooks/useScheduleCopyActions.js";
import { useStaffExportActions } from "./hooks/useStaffExportActions.js";
import { useProgressGoalActions } from "./hooks/useProgressGoalActions.js";
import { useVisualLibraryActions } from "./hooks/useVisualLibraryActions.js";
import { useSupportPlanActions } from "./hooks/useSupportPlanActions.js";
import { useAuthActions } from "./hooks/useAuthActions.js";
import { useProfileActions } from "./hooks/useProfileActions.js";
import { useModeDateActions } from "./hooks/useModeDateActions.js";
import { useBoardActions } from "./hooks/useBoardActions.js";
import { useDailyDocumentationActions } from "./hooks/useDailyDocumentationActions.js";
import { useCloudSnapshotActions } from "./hooks/useCloudSnapshotActions.js";
import { useScheduleActivityActions } from "./hooks/useScheduleActivityActions.js";
import { useActivityBankActions } from "./hooks/useActivityBankActions.js";
import { useTemplateActions } from "./hooks/useTemplateActions.js";
import { useStaffSettingsActions } from "./hooks/useStaffSettingsActions.js";
import { useFirstThenActions } from "./hooks/useFirstThenActions.js";

import { getTodayDateKey } from "./utils/documentationHelpers.js";
import { updateProfileScheduleForDate } from "./utils/scheduleDateHelpers.js";
import {recordsForDay} from "./utils/datedReview.js";
import {projectDailyDocumentation} from "./utils/dailyDocumentation.js";
import { formatWeeklyProgressReport, buildWeeklyProgressSummary } from "./utils/progressDashboard.js";
import { createId } from "./utils/formatters.js";
import {appendCareScheduleRevision} from "./utils/careSchedule.js";
import {appendCarePlanRevision} from "./utils/carePlanRegister.js";
import {
  confirmMajorStudentAction as confirmStudentActionWithSettings,
  playStudentAudioFeedback as playStudentAudioFeedbackWithSettings,
} from "./utils/studentActionHelpers.js";


const PROFILES_STORAGE_KEY = "accessflow.profiles.v5";
const SELECTED_PROFILE_STORAGE_KEY = "accessflow.selectedProfile.v5";
const TEMPLATES_STORAGE_KEY = "accessflow.templates.v5";
const MODE_STORAGE_KEY = "accessflow.mode.v5";
const STUDENT_VIEW_STORAGE_KEY = "accessflow.studentView.v5";
const DOCUMENTATION_DATE_STORAGE_KEY = "accessflow.documentationDate.v5";
const SCHEDULE_DATE_STORAGE_KEY = "accessflow.scheduleDate.v15";
const SYNC_METADATA_STORAGE_KEY = "accessflow.syncMetadata.v9";
const THEME_STORAGE_KEY = "accessflow.theme.v10";
const TEXT_TO_SPEECH_STORAGE_KEY = "accessflow.textToSpeech.v14";
const ENABLE_GOOGLE_AUTH = import.meta.env.VITE_ENABLE_GOOGLE_AUTH === "true";
const STAFF_SECURITY_STORAGE_KEY = "accessflow.staffSecurity.v20";
const ROLE_PERMISSIONS_STORAGE_KEY = "accessflow.rolePermissions.v20";

// Load each workspace only when it is first opened; shared domain state remains in App.
const StaffView = lazy(() => import("./components/staff/StaffView.jsx"));
const StudentView = lazy(() => import("./components/student/StudentView.jsx"));

/** Mount with admitted session/membership or isolated guided-demo seed. */
export default function App({initialSession=null,workspaceMembership=null,demoSeed=null,presentationControl=null,onResetPresentation}={}) {
  const initialProfiles=demoSeed?.profiles??starterProfiles;
  const [profiles, setProfiles] = useLocalStorage(PROFILES_STORAGE_KEY, initialProfiles);
  const [selectedProfileId, setSelectedProfileId] = useLocalStorage(
    SELECTED_PROFILE_STORAGE_KEY,
    demoSeed?.scenario.memberId??initialProfiles[0]?.id??null
  );
  const [templates, setTemplates] = useLocalStorage(TEMPLATES_STORAGE_KEY, starterTemplates);
  const [mode, setMode] = useLocalStorage(MODE_STORAGE_KEY, demoSeed?.scenario.mode??"student");
  const [theme, setTheme] = useLocalStorage(THEME_STORAGE_KEY, "light");
  const [textToSpeechEnabled, setTextToSpeechEnabled] = useLocalStorage(TEXT_TO_SPEECH_STORAGE_KEY, false);
  const [studentViewMode, setStudentViewMode] = useLocalStorage(
    STUDENT_VIEW_STORAGE_KEY,
    "schedule"
  );
  const [documentationDate, setDocumentationDate] = useLocalStorage(
    DOCUMENTATION_DATE_STORAGE_KEY,
    demoSeed?.date??getTodayDateKey()
  );
  const [scheduleDate, setScheduleDate] = useLocalStorage(
    SCHEDULE_DATE_STORAGE_KEY,
    demoSeed?.date??getTodayDateKey()
  );
  const [selectedActivityId, setSelectedActivityId] = useState(
    initialProfiles.find(p=>p.id===(demoSeed?.scenario.memberId??initialProfiles[0]?.id))?.activities[0]?.id??null
  );
  const [announcement, setAnnouncement] = useState("");
  const [memberSettingsOpen, setMemberSettingsOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [exportStatus, setExportStatus] = useState("");
  const [importStatus, setImportStatus] = useState("");
  const [syncStatus, setSyncStatus] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [session, setSession] = useState(initialSession);
  const [authStatus, setAuthStatus] = useState("");
  const [isAuthWorking, setIsAuthWorking] = useState(false);
  const [syncMetadata, setSyncMetadata] = useLocalStorage(SYNC_METADATA_STORAGE_KEY, {
    lastSavedAt: null,
    lastLoadedAt: null,
    lastSnapshotId: null,
  });
  const [staffSecurity, setStaffSecurity] = useLocalStorage(STAFF_SECURITY_STORAGE_KEY, getStaffSecurity());
  const [rolePermissions, setRolePermissions] = useLocalStorage(ROLE_PERMISSIONS_STORAGE_KEY, getRolePermissions());
  const [staffUnlocked, setStaffUnlocked] = useState(false);

/** Saved selection may fall back to the first profile without rewriting its records. */
  const selectedProfile = useMemo(() => {
    return profiles.find((profile) => profile.id === selectedProfileId) ?? profiles[0] ?? null;
  }, [profiles, selectedProfileId]);

  // Recompute normalized preferences and AAC rows only when their immutable source changes.
  const {
    activities,
    activityBank,
    choiceBoardItems,
    visualLibrary,
    progressGoals,
    supportEvents,
    firstThenBoard,
    displaySettings,
    transitionSettings,
    accessibilityReview,
    reinforcementSettings,
    regulationPlan,
    communicationSupportSettings,
    selfAdvocacySupportSettings,
    lifeSkillsSettings,
    aboutMeProfile,
    aacExpansionSettings,
    supportObservations,
    checkIns,
    sessionNotes
  } = useMemo(() => projectProfile(selectedProfile,scheduleDate), [selectedProfile,scheduleDate]);
  const safeStaffSecurity = getStaffSecurity(staffSecurity);
  const safeRolePermissions = getRolePermissions(rolePermissions);

  const selectedActivity = useMemo(
    () => activities.find((activity) => activity.id === selectedActivityId) ?? null,
    [activities, selectedActivityId]
  );

  const dailyDocumentation=useMemo(
    ()=>projectDailyDocumentation(selectedProfile,documentationDate),
    [selectedProfile,documentationDate]
  );
  const {dailyNote,schedule:datedSchedule,events:datedEvents}=dailyDocumentation;

  const weeklyProgressSummary = useMemo(
    () => buildWeeklyProgressSummary(selectedProfile, documentationDate, progressGoals),
    [selectedProfile, documentationDate, progressGoals]
  );

  const weeklyProgressReport = useMemo(
    () => formatWeeklyProgressReport(selectedProfile?.name, weeklyProgressSummary),
    [selectedProfile?.name, weeklyProgressSummary]
  );

/** Historical reports use the recorded day, not today's editable schedule. */
  const datedCheckIns=useMemo(()=>recordsForDay(checkIns,documentationDate),[checkIns,documentationDate]);
  const handoffReport = useMemo(
    () =>
      buildHandoffReport({
        profile: selectedProfile,
        activities:datedSchedule.activities,
        scheduleRecorded:datedSchedule.recorded,
        dailyEvidence:dailyDocumentation,
        dailyNote,
        supportEvents:datedEvents,
        progressGoals,
        checkIns:datedCheckIns,
        regulationPlan,
      }),
    [selectedProfile, datedSchedule, dailyNote, datedEvents, dailyDocumentation, progressGoals, datedCheckIns, regulationPlan]
  );

/** Portable projection excludes ephemeral messages and credentials. */
  const workspaceData = useMemo(
    () => ({
      profiles,
      templates,
      selectedProfileId: selectedProfile?.id ?? selectedProfileId,
      documentationDate,
      scheduleDate,
      mode,
      studentViewMode,
    }),
    [profiles, templates, selectedProfile?.id, selectedProfileId, documentationDate, scheduleDate, mode, studentViewMode]
  );

  const dataHealth = useMemo(
    () => analyzeWorkspaceData({ profiles, templates }),
    [profiles, templates]
  );

/** JSON equality marker for dirty-state detection; not a cryptographic signature. */
  const workspaceDataFingerprint = useMemo(
    () => JSON.stringify(workspaceData),
    [workspaceData]
  );

  useLegacyStudentViewMigration(studentViewMode, setStudentViewMode);
  useThemeEffect(theme);
  useReadAloudEffect(textToSpeechEnabled,mode+":"+selectedProfileId+":"+memberSettingsOpen);

  const {
    hasUnsavedCloudChanges,
    syncReminder,
    markWorkspaceClean,
    markNextWorkspaceClean,
    markWorkspaceDirty,
  } = useWorkspaceDirtyState(workspaceDataFingerprint);

  const lastSessionUserIdRef = useSupabaseSessionEffect({
    setSession,
    setAuthStatus,
    setMode,
    setAnnouncement,
  });


/** Resolve current preferences for explicit commands. */
function getStudentDisplaySettings() {
  return getDisplaySettings(selectedProfile);
}

/** Request confirmation according to configured action policy. */
function confirmMajorStudentAction(message) {
  return confirmStudentActionWithSettings(getStudentDisplaySettings(), message);
}

/** Optional feedback controlled by member settings. */
function playStudentAudioFeedback(message) {
  playStudentAudioFeedbackWithSettings(getStudentDisplaySettings(), message);
}

/** Apply an immutable transition by selected ID using latest queued state. */
  function updateSelectedProfile(updater) {
    if (!selectedProfile) {
      return;
    }

    setProfiles((currentProfiles) =>
      currentProfiles.map((profile) =>
        profile.id === selectedProfile.id ? updater(profile) : profile
      )
    );
  }

/** Edit the selected schedule date only. */
  function updateSelectedProfileActivities(updater) {
    updateSelectedProfile((profile) => updateProfileScheduleForDate(profile, scheduleDate, updater));
  }

/** Clear stale import/export/sync notices after local mutation. */
  function clearPortableStatuses() {
    setCopyStatus("");
    setExportStatus("");
    setImportStatus("");
    setSyncStatus("");
  }

  const {
    handleSignUp,
    handleGoogleSignIn,
    handleSignIn,
    handleSignOut,
  } = useAuthActions({
    setIsAuthWorking,
    setAuthStatus,
    setSession,
    lastSessionUserIdRef,
    setMode,
    setAnnouncement,
    setSyncStatus,
  });

  const {
    handleSelectProfile,
    handleAddProfile,
    handleUpdateProfile,
    handleDeleteProfile,
    handleResetDemo,
  } = useProfileActions({
    profiles,
    selectedProfileId,
    setProfiles,
    setTemplates,
    setSelectedProfileId,
    setSelectedActivityId,
    setDocumentationDate,
    clearPortableStatuses,
    setAnnouncement,
  });

  const {
    handleModeChange,
    handleThemeChange,
    handleStudentViewModeChange,
    handleScheduleDateChange,
    handleDocumentationDateChange,
  } = useModeDateActions({
    selectedProfile,
    safeStaffSecurity,
    staffUnlocked,
    setStaffUnlocked,
    setMode,
    setTheme,
    setStudentViewMode,
    setScheduleDate,
    setDocumentationDate,
    setSelectedActivityId,
    clearPortableStatuses,
    setAnnouncement,
  });

  const {
    handleAddBoardItem,
    handleUpdateBoardItem,
    handleDeleteBoardItem,
    handleResetBoardItems,
  } = useBoardActions({
    updateSelectedProfile,
    clearPortableStatuses,
    setAnnouncement,
  });

  const {
    handleUpdateDailyNote,
    handleCopyDailyNote,
    handleDownloadDailyNote,
    handleDownloadActivityCsv,
    handleDownloadDailyEvidenceCsv,
    handleDownloadDailySupportCsv,
  } = useDailyDocumentationActions({
    selectedProfile,
    dailyDocumentation,
    documentationDate,
    updateSelectedProfile,
    clearPortableStatuses,
    setCopyStatus,
  });

  const {
    handleExportBackup,
    handleImportBackup,
    importPreview,cancelImport,confirmImport,
    handleSaveCloudSnapshot,
    handleLoadCloudSnapshot,
  } = useCloudSnapshotActions({
    workspaceMembership,
    workspaceData,
    workspaceDataFingerprint,
    setProfiles,
    setTemplates,
    setSelectedProfileId,
    setDocumentationDate,
    setScheduleDate,
    setMode,
    setStudentViewMode,
    setSelectedActivityId,
    setCopyStatus,
    setExportStatus,
    setImportStatus,
    setSyncStatus,
    setIsSyncing,
    setAnnouncement,
    setSyncMetadata,
    markWorkspaceClean,
    markNextWorkspaceClean,
    markWorkspaceDirty,
  });

  const {
    handleAddActivity,
    handleStudentAddActivity,
    handleApplyDailyTemplate,
    handleSelectActivity,
    handleToggleActivityComplete,
    handleToggleStep,
    handleMoveActivity,
    handleStudentMoveActivity,
    handleStudentRemoveActivity,
    handleUpdateActivity,
    handleUpdateStep,
    handleUpdateStepPrompt,
    handleDismissReview,
    handleAddStep,
    handleDeleteStep,
    handleMoveStep,
    handleDeleteActivity,
    handleClearSchedule,
    handleStudentClearSchedule,
  } = useScheduleActivityActions({
    selectedProfile,
    activities,
    activityBank,
    scheduleDate,
    selectedActivityId,
    setSelectedActivityId,
    updateSelectedProfileActivities,
    clearPortableStatuses,
    setAnnouncement,
    confirmMajorStudentAction,
    playStudentAudioFeedback,
  });

  const {
    handleAddChoiceToBank,
    handleUpdateBankChoice,
    handleSaveActivityToBank,
    handleAddBankChoiceToSchedule,
    handleDeleteBankChoice,
  } = useActivityBankActions({
    selectedProfile,
    activities,
    activityBank,
    updateSelectedProfile,
    updateSelectedProfileActivities,
    handleUpdateActivity,
    setSelectedActivityId,
    clearPortableStatuses,
    setAnnouncement,
  });

  const {
    handleSaveCurrentScheduleAsTemplate,
    handleApplyTemplateToProfile,
    handleDeleteTemplate,
  } = useTemplateActions({
    selectedProfile,
    templates,
    setTemplates,
    updateSelectedProfile,
    setSelectedActivityId,
    clearPortableStatuses,
    setAnnouncement,
  });

  const {
    handleUpdateTransitionSettings,
    handleUpdateAccessibilityReview,
    handleUpdateStaffSecurity,
    handleLockStaff,
    handleUpdateRolePermissions,
  } = useStaffSettingsActions({
    updateSelectedProfile,
    clearPortableStatuses,
    setStaffSecurity,
    setRolePermissions,
    setStaffUnlocked,
    setMode,
    setAnnouncement,
  });

  const {
    handleUpdateFirstThenBoard,
    handleAddFirstThenToSchedule,
  } = useFirstThenActions({
    firstThenBoard,
    activityBank,
    selectedProfile,
    selectedActivityId,
    updateSelectedProfile,
    updateSelectedProfileActivities,
    setSelectedActivityId,
    clearPortableStatuses,
    setAnnouncement,
  });

/** Append an explicit support action with fresh ID and recording timestamp. */
  function recordSupportEvent(event) {
    if (!selectedProfile) {
      return;
    }

    const nextEvent = {
      id: createId("support-event"),
      type: event.type,
      label: event.label,
      activityId: event.activityId ?? null,
      activityLabel: event.activityLabel ?? null,
      createdAt: new Date().toISOString(),
      date: getTodayDateKey(),
    };

    updateSelectedProfile((profile) => ({
      ...profile,
      supportEvents: [...(profile.supportEvents ?? []), nextEvent],
    }));

    clearPortableStatuses();
    setAnnouncement(`${event.label} recorded.`);
  }


const {
  handleApplyCurrentScheduleToTomorrow,
  handleApplyCurrentScheduleToWeek,
} = useScheduleCopyActions({
  scheduleDate,
  activities,
  updateSelectedProfile,
  clearPortableStatuses,
  setAnnouncement,
});

const {
  handleDownloadWeeklyReport,
  handleDownloadWeeklyDailyCsv,handleDownloadWeeklySupportCsv,
  handleDownloadHandoffReport,
  handleDownloadNormalizedExport,
  handleDownloadGoalCsv,
  handleDownloadSupportEventCsv,
  handleDownloadPromptCsv,
  handleExportSingleProfile,
} = useStaffExportActions({
  selectedProfile,
  progressGoals,
  supportEvents,
  weeklyProgressSummary,
  weeklyProgressReport,
  handoffReport,
  documentationDate,
  profiles,
  templates,
  setCopyStatus,
  setExportStatus,
});

const {
  handleAddGoal,
  handleUpdateGoal,
  handleDeleteGoal,
} = useProgressGoalActions({
  updateSelectedProfile,
  clearPortableStatuses,
  setAnnouncement,
});

const {
  handleAddVisualLibraryItem,
  handleUpdateVisualLibraryItem,
  handleDeleteVisualLibraryItem,
  handleResetVisualLibrary,
} = useVisualLibraryActions({
  updateSelectedProfile,
  clearPortableStatuses,
  setAnnouncement,
});

const {
  handleRecordCheckIn,
  handleUpdateReinforcementSettings,
  handleRequestReward,
  handleUpdateRegulationPlan,
  handleUpdateCommunicationSupportSettings,
  handleUpdateSelfAdvocacySupportSettings,
  handleUpdateLifeSkillsSettings,
  handleUpdateAacExpansionSettings,
  handleUpdateAboutMeProfile,
  handleAddSupportObservation,
  handleAddSessionNote,
} = useSupportPlanActions({
  documentationDate,
  updateSelectedProfile,
  recordSupportEvent,
  clearPortableStatuses,
  setAnnouncement,
});

  // Member display preferences are profile-scoped; administrative settings still use the staff gate.
  const changeMemberPreference = (key, value) =>
    setProfiles(current => updateMemberAccessPreference(current, selectedProfile?.id, key, value));
  function changeReadAloud(enabled) {
    setTextToSpeechEnabled(enabled);
    setAnnouncement(enabled ? "Read aloud on." : "Read aloud off.");
  }
  function changeWorkspaceMode(nextMode) {
    if (nextMode === "student") setMemberSettingsOpen(false);
    handleModeChange(nextMode);
  }
  function closeMemberSettings() {
    setMemberSettingsOpen(false);
  }

  const modeControls=(<ModeToggle
          mode={mode}
          onModeChange={changeWorkspaceMode}
          theme={theme}
          onThemeChange={handleThemeChange}
          textToSpeechEnabled={textToSpeechEnabled}
          onTextToSpeechChange={changeReadAloud}
          textToSpeechAvailable={typeof window !== "undefined" && Boolean(window.speechSynthesis)}
          hideStaffSwitch={mode === "student" && safeStaffSecurity.hideStaffSwitchInStudentMode}
        />);
  return (
    <main id="accessflow-main" className={`app-shell af-shell af-mode-${mode}`}>
      <a className="skip-link" href="#accessflow-content">Skip to main content</a>
      <WorkspaceHeader mode={mode} selectedProfile={selectedProfile} modeControls={modeControls}
        settingsOpen={memberSettingsOpen} onOpenSettings={() => setMemberSettingsOpen(open=>!open)}
        displaySettings={displaySettings} onAccessPreferenceChange={changeMemberPreference}
        theme={theme} onThemeChange={handleThemeChange} textToSpeechEnabled={textToSpeechEnabled}
        onTextToSpeechChange={changeReadAloud}
        textToSpeechAvailable={typeof window !== "undefined" && Boolean(window.speechSynthesis)}/>

      {deploymentMode === "demo" ? (
        <aside className="prototype-warning" role="note">
          <strong>{mode==="student"?"Fictional demo only":"Public demonstration — fictional data only"}</strong>
          <p>{mode==="student"?"No real personal data. No account or cloud sync. Changes stay in this browser.":"No account or cloud synchronization. Changes stay in this browser. Never enter real member or staff information."}</p>
        </aside>
      ) : null}
      {deploymentMode==="demo"&&mode!=="student"?presentationControl:null}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <div id="accessflow-content" tabIndex="-1">
      <Suspense fallback={<p role="status" className="panel">Loading workspace…</p>}>
      {mode === "student" ? (
        <StudentView
          key={selectedProfile?.id}
          profile={selectedProfile}
          activities={activities}
          selectedActivity={selectedActivity}
          selectedActivityId={selectedActivityId}
          scheduleDate={scheduleDate}
          onScheduleDateChange={handleScheduleDateChange}
          studentViewMode={studentViewMode}
          studentActivityLibrary={activityBank}
          choiceBoardItems={choiceBoardItems}
          independenceSettings={getIndependenceSettings(selectedProfile)}
          displaySettings={displaySettings}
          onAccessPreferenceChange={changeMemberPreference}
          settingsOpen={memberSettingsOpen} onCloseSettings={closeMemberSettings}
          presentationControl={deploymentMode === "demo" ? presentationControl : null}
          transitionSettings={transitionSettings}
          reinforcementSettings={reinforcementSettings}
          communicationSupportSettings={communicationSupportSettings}
          selfAdvocacySupportSettings={selfAdvocacySupportSettings}
          lifeSkillsSettings={lifeSkillsSettings}
          aboutMeProfile={aboutMeProfile}
          aacExpansionSettings={aacExpansionSettings}
          hideStaffAccess={safeStaffSecurity.hideStaffSwitchInStudentMode}
          supportEvents={supportEvents}
          onStudentViewModeChange={handleStudentViewModeChange}
          onSelectActivity={handleSelectActivity}
          onToggleActivityComplete={handleToggleActivityComplete}
          onToggleStep={handleToggleStep}
          onUpdateActivityVisual={(activityId, visual) => handleUpdateActivity(activityId, { visual })}
          onUpdateStepVisual={(activityId, stepId, visual) => handleUpdateStep(activityId, stepId, { visual })}
          onUpdateStepPrompt={handleUpdateStepPrompt}
          onStudentAddActivity={handleStudentAddActivity}
          onSupportRequest={recordSupportEvent}
          onRecordCheckIn={handleRecordCheckIn}
          onRecordCare={(input) => {
            updateSelectedProfile(profile => appendCareObservation(profile,input,"member"));
            clearPortableStatuses();
          }}
          onRequestReward={handleRequestReward}
          onMoveActivity={handleStudentMoveActivity}
          onRemoveActivity={handleStudentRemoveActivity}
          onStudentClearSchedule={handleStudentClearSchedule}
          onCloseDetail={() => setSelectedActivityId(null)}
          session={session}
          authStatus={authStatus}
          isAuthWorking={isAuthWorking}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onGoogleSignIn={ENABLE_GOOGLE_AUTH ? handleGoogleSignIn : null}
          onSignOut={handleSignOut}
          onOpenStaffMode={() => changeWorkspaceMode("staff")}
        />
      ) : canOpenStaff(deploymentMode, session, workspaceMembership) ? (
        <StaffView
          reviewContext={reviewSessionContext(deploymentMode,session,workspaceMembership)}
          demoSeed={demoSeed}
          profiles={profiles}
          selectedProfile={selectedProfile}
          selectedProfileId={selectedProfile?.id ?? selectedProfileId}
          templates={templates}
          activities={activities}
          dailyDocumentation={dailyDocumentation}
          activityBank={activityBank}
          choiceBoardItems={choiceBoardItems}
          visualLibrary={visualLibrary}
          progressGoals={progressGoals}
          weeklyProgressSummary={weeklyProgressSummary}
          weeklyProgressReport={weeklyProgressReport}
          transitionSettings={transitionSettings}
          accessibilityReview={accessibilityReview}
          staffSecurity={safeStaffSecurity}
          rolePermissions={safeRolePermissions}
          reinforcementSettings={reinforcementSettings}
          communicationSupportSettings={communicationSupportSettings}
          selfAdvocacySupportSettings={selfAdvocacySupportSettings}
          lifeSkillsSettings={lifeSkillsSettings}
          aboutMeProfile={aboutMeProfile}
          aacExpansionSettings={aacExpansionSettings}
          supportObservations={supportObservations}
          regulationPlan={regulationPlan}
          handoffReport={handoffReport}
          dataHealth={dataHealth}
          sessionNotes={sessionNotes}
          supportEvents={supportEvents}
          firstThenBoard={firstThenBoard}
          displaySettings={displaySettings}
          selectedActivity={selectedActivity}
          selectedActivityId={selectedActivityId}
          scheduleDate={scheduleDate}
          onScheduleDateChange={handleScheduleDateChange}
          documentationDate={documentationDate}
          dailyNote={dailyNote}
          copyStatus={copyStatus}
          exportStatus={exportStatus}
          importStatus={importStatus}
          syncStatus={syncStatus}
          isSyncing={isSyncing}
          syncMetadata={syncMetadata}
          hasUnsavedCloudChanges={hasUnsavedCloudChanges}
          syncReminder={syncReminder}
          session={session}
          authStatus={authStatus}
          isAuthWorking={isAuthWorking}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onGoogleSignIn={ENABLE_GOOGLE_AUTH ? handleGoogleSignIn : null}
          onSignOut={handleSignOut}
          onDocumentationDateChange={handleDocumentationDateChange}
          onUpdateDailyNote={handleUpdateDailyNote}
          onCopyDailyNote={handleCopyDailyNote}
          onDownloadDailyNote={handleDownloadDailyNote}
          onDownloadActivityCsv={handleDownloadActivityCsv}
          onDownloadDailyEvidenceCsv={handleDownloadDailyEvidenceCsv}
          onDownloadDailySupportCsv={handleDownloadDailySupportCsv}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          importPreview={importPreview} onCancelImport={cancelImport} onConfirmImport={confirmImport}
          onSaveCloudSnapshot={handleSaveCloudSnapshot}
          onLoadCloudSnapshot={handleLoadCloudSnapshot}
          onSelectProfile={handleSelectProfile}
          onAddProfile={handleAddProfile}
          onUpdateProfile={handleUpdateProfile}
          onDeleteProfile={handleDeleteProfile}
          onDismissReview={handleDismissReview}
          onUpdateFirstThenBoard={handleUpdateFirstThenBoard}
          onAddFirstThenToSchedule={handleAddFirstThenToSchedule}
          onApplyDailyTemplate={handleApplyDailyTemplate}
          onOpenStudentMode={() => changeWorkspaceMode("student")}
          onSaveCurrentScheduleAsTemplate={handleSaveCurrentScheduleAsTemplate}
          onApplyTemplateToProfile={handleApplyTemplateToProfile}
          onDeleteTemplate={handleDeleteTemplate}
          onAddActivity={handleAddActivity}
          onAddChoiceToBank={handleAddChoiceToBank}
          onAddBoardItem={handleAddBoardItem}
          onAddVisualLibraryItem={handleAddVisualLibraryItem}
          onAddGoal={handleAddGoal}
          onUpdateGoal={handleUpdateGoal}
          onDeleteGoal={handleDeleteGoal}
          onDownloadWeeklyReport={handleDownloadWeeklyReport}
          onDownloadWeeklyDailyCsv={handleDownloadWeeklyDailyCsv}
          onDownloadWeeklySupportCsv={handleDownloadWeeklySupportCsv}
          onUpdateTransitionSettings={handleUpdateTransitionSettings}
          onUpdateReinforcementSettings={handleUpdateReinforcementSettings}
          onUpdateRegulationPlan={handleUpdateRegulationPlan}
          onUpdateCommunicationSupportSettings={handleUpdateCommunicationSupportSettings}
          onUpdateSelfAdvocacySupportSettings={handleUpdateSelfAdvocacySupportSettings}
          onUpdateLifeSkillsSettings={handleUpdateLifeSkillsSettings}
          onUpdateAacExpansionSettings={handleUpdateAacExpansionSettings}
          onUpdateAboutMeProfile={handleUpdateAboutMeProfile}
          onAddSupportObservation={handleAddSupportObservation}
          onSaveSubmission={(template, metadata) => {
            const input={...metadata,sessionContext:reviewSessionContext(deploymentMode,session,workspaceMembership)};
            const next=submitProfileDraft(selectedProfile,template,input);
            if(next===selectedProfile&&!(selectedProfile.formSubmissions??[]).some(s=>s.id===input.id))throw Error("Draft changed. Review the current answers before submitting.");
            updateSelectedProfile(profile => submitProfileDraft(profile, template, input));
            clearPortableStatuses();
          }}
          onUpdateFormWorkspace={(reducer) => {
            updateSelectedProfile(profile => ({ ...profile, formWorkspace: reducer(normalizeFormWorkspace(profile.formWorkspace)) }));
            clearPortableStatuses();
          }}
          onRecordCare={(input) => {
            appendCareObservation(selectedProfile,input,"staff");
            updateSelectedProfile(profile => appendCareObservation(profile,input,"staff"));
            clearPortableStatuses();
          }}
          onSaveUnitRoster={(roster,unit) => {
            saveUnitRoster(profiles,roster,unit);
            setProfiles(current=>saveUnitRoster(current,roster,unit));
            clearPortableStatuses();
          }}
          onSaveUnitNight={(roster,date,unit) => {
            const now=Date.now();saveUnitNight(profiles,roster,date,unit,now);
            setProfiles(current=>saveUnitNight(current,roster,date,unit,now));
            clearPortableStatuses();
          }}
          onRecordUnitCheck={(memberId,date,input) => {
            const now=Date.now();appendBedCheck(profiles,memberId,date,input,now);
            setProfiles(current=>appendBedCheck(current,memberId,date,input,now));
            clearPortableStatuses();
          }}
          onSaveHandoffReview={(review)=>{
            const sessionContext=reviewSessionContext(deploymentMode,session,workspaceMembership);
            if(!handoffReviewMatches(review,{profileId:selectedProfile?.id,date:documentationDate,report:handoffReport,sessionContext}))throw Error("Report changed. Prepare a new review copy.");
            const row={...review,reviewedAt:review.recordedAt,recordedAt:Date.now()};
            appendHandoffReview(selectedProfile,row);
            updateSelectedProfile(profile=>appendHandoffReview(profile,row));
            clearPortableStatuses();
          }}
          onRecordCareReview={(input) => {
            const event={...input,sessionContext:reviewSessionContext(deploymentMode,session,workspaceMembership)};
            appendCareReviewEvent(selectedProfile,event);
            updateSelectedProfile(profile => appendCareReviewEvent(profile,event));
            clearPortableStatuses();
          }}
          onSaveCarePlan={(input)=>{
            const revision={...input,id:createId("care-plan-revision"),recordedAt:Date.now()};
            appendCarePlanRevision(selectedProfile,revision);
            updateSelectedProfile(profile=>appendCarePlanRevision(profile,revision));
            clearPortableStatuses();
          }}
          onSaveCareSchedule={(input) => {
            const revision={...input,id:createId("care-schedule"),recordedAt:Date.now()};
            appendCareScheduleRevision(selectedProfile,revision);
            updateSelectedProfile(profile => appendCareScheduleRevision(profile,revision));
            clearPortableStatuses();
          }}
          onSetCareSelfReport={(enabled) => {
            updateSelectedProfile(profile => ({...profile,careSelfReportEnabled:enabled}));
            clearPortableStatuses();
          }}
          onUpdateTracking={(reducer) => {
            updateSelectedProfile(profile => ({ ...profile, tracking: reducer(trackingForProfile(profile)) }));
            clearPortableStatuses();
          }}
          onAddSessionNote={handleAddSessionNote}
          onDownloadHandoffReport={handleDownloadHandoffReport}
          onDownloadNormalizedExport={handleDownloadNormalizedExport}
          onUpdateAccessibilityReview={handleUpdateAccessibilityReview}
          onUpdateStaffSecurity={handleUpdateStaffSecurity}
          onLockStaff={handleLockStaff}
          onUpdateRolePermissions={handleUpdateRolePermissions}
          onApplyCurrentScheduleToTomorrow={handleApplyCurrentScheduleToTomorrow}
          onApplyCurrentScheduleToWeek={handleApplyCurrentScheduleToWeek}
          onDownloadGoalCsv={handleDownloadGoalCsv}
          onDownloadSupportEventCsv={handleDownloadSupportEventCsv}
          onDownloadPromptCsv={handleDownloadPromptCsv}
          onExportSingleProfile={handleExportSingleProfile}
          onUpdateVisualLibraryItem={handleUpdateVisualLibraryItem}
          onDeleteVisualLibraryItem={handleDeleteVisualLibraryItem}
          onResetVisualLibrary={handleResetVisualLibrary}
          onUpdateBoardItem={handleUpdateBoardItem}
          onDeleteBoardItem={handleDeleteBoardItem}
          onResetBoardItems={handleResetBoardItems}
          onUpdateBankChoice={handleUpdateBankChoice}
          onSaveActivityToBank={handleSaveActivityToBank}
          onAddBankChoiceToSchedule={handleAddBankChoiceToSchedule}
          onDeleteBankChoice={handleDeleteBankChoice}
          onSelectActivity={handleSelectActivity}
          onMoveActivity={handleMoveActivity}
          onUpdateActivity={handleUpdateActivity}
          onUpdateStep={handleUpdateStep}
          onAddStep={handleAddStep}
          onDeleteStep={handleDeleteStep}
          onMoveStep={handleMoveStep}
          onDeleteActivity={handleDeleteActivity}
          onResetDemo={onResetPresentation??handleResetDemo}
          onClearSchedule={handleClearSchedule}
        />
      ) : (
        <StaffAuthGate
          session={session}
          authStatus={authStatus}
          isAuthWorking={isAuthWorking}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onGoogleSignIn={ENABLE_GOOGLE_AUTH ? handleGoogleSignIn : null}
          onSignOut={handleSignOut}
          onOpenStudentMode={() => changeWorkspaceMode("student")}
        />
      )}
      </Suspense>
      </div>
    </main>
  );
}
