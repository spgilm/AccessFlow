/** Staff workspace composition root. Receives shared records and mutation callbacks from App. Owns route, fictional assignment/training state and quick-action preferences. Local roles are presentation choices, not server authorization. */
import { useMemo,useState } from "react";
import {emptyTraining,normalizeTraining,sampleModule} from "../../utils/training.js";
import StaffNavigation from "./StaffNavigation.jsx";
import TrainingPanel from "./training/TrainingPanel.jsx";
import AssignmentPlanner from "./operations/AssignmentPlanner.jsx";
import {normalizeAssignments,addAssignments,cancelAssignment,upcomingAssignments} from "../../utils/assignmentPlanning.js";
import HelpCenter from "../shared/HelpCenter.jsx";
import {staffRouteIds,resolveStaffLanding,defaultStaffLanding,staffLandingRoles,staffNavigation,resolveQuickActions} from "../../data/workspaceNavigation.js";
import {useLocalStorage} from "../../hooks/useLocalStorage.js";
import {deploymentMode} from "../../utils/deploymentMode.js";
import ToolGroup from "../shared/ToolGroup.jsx";
import AddActivityForm from "./schedule/AddActivityForm.jsx";
import AuthPanel from "./settings/AuthPanel.jsx";
import DataManagementPanel from "./settings/DataManagementPanel.jsx";
import StaffSetupWizard from "./setup/StaffSetupWizard.jsx";
import ScheduleDatePicker from "../shared/ScheduleDatePicker.jsx";
import DailyTemplateButtons from "./schedule/DailyTemplateButtons.jsx";
import DocumentationPanel from "./notes/DocumentationPanel.jsx";
import EventLogPanel from "./notes/EventLogPanel.jsx";
import FirstThenBoardManager from "./choices/FirstThenBoardManager.jsx";
import ReviewQueuePanel from "./schedule/ReviewQueuePanel.jsx";
import ProfileManager from "./setup/ProfileManager.jsx";
import StudentModePresetPanel from "./setup/StudentModePresetPanel.jsx";
import FeaturePresetPanel from "./setup/FeaturePresetPanel.jsx";
import StaffActivityEditor from "./schedule/StaffActivityEditor.jsx";
import StaffActivityList from "./schedule/StaffActivityList.jsx";
import StaffChoiceBankPanel from "./choices/StaffChoiceBankPanel.jsx";
import StaffChoiceBoardManager from "./choices/StaffChoiceBoardManager.jsx";
import StaffVisualLibraryPanel from "./choices/StaffVisualLibraryPanel.jsx";
import StaffIconLibraryPanel from "./choices/StaffIconLibraryPanel.jsx";
import StaffGoalPanel from "./notes/StaffGoalPanel.jsx";
import WeeklyProgressPanel from "./reports/WeeklyProgressPanel.jsx";
import ExportUpgradePanel from "./settings/ExportUpgradePanel.jsx";
import RoutineTemplatePanel from "./schedule/RoutineTemplatePanel.jsx";
import AccessibilityReviewPanel from "./notes/AccessibilityReviewPanel.jsx";
import RolePermissionsPanel from "./settings/RolePermissionsPanel.jsx";
import StaffSecurityPanel from "./settings/StaffSecurityPanel.jsx";
import StaffTransitionSettingsPanel from "./students/StaffTransitionSettingsPanel.jsx";
import StaffDashboardPanel from "./dashboard/StaffDashboardPanel.jsx";
import StaffFeatureGuidePanel from "./dashboard/StaffFeatureGuidePanel.jsx";
import ActivitySearchPanel from "./choices/ActivitySearchPanel.jsx";
import ProfileRecommendationsPanel from "./setup/ProfileRecommendationsPanel.jsx";
import PrintSchedulePanel from "./schedule/PrintSchedulePanel.jsx";
import HandoffReportPanel from "./reports/HandoffReportPanel.jsx";
import CaregiverHandoffPanel from "./reports/CaregiverHandoffPanel.jsx";
import AboutMeExportPanel from "./reports/AboutMeExportPanel.jsx";
import CommunicationHistoryPanel from "./reports/CommunicationHistoryPanel.jsx";
import GoalSupportRecommendationsPanel from "./reports/GoalSupportRecommendationsPanel.jsx";
import ActivitySupportPatternPanel from "./reports/ActivitySupportPatternPanel.jsx";
import ActivityReadinessReviewPanel from "./reports/ActivityReadinessReviewPanel.jsx";
import TryAgainLaterQueuePanel from "./reports/TryAgainLaterQueuePanel.jsx";
import SessionNoteWizardPanel from "./notes/SessionNoteWizardPanel.jsx";
import StaffObservationLogPanel from "./notes/StaffObservationLogPanel.jsx";
import StructuredTrackingPanel from "./notes/StructuredTrackingPanel.jsx";
import ResidentialCarePanel from "./notes/ResidentialCarePanel.jsx";
import UnitBedChecks from "./notes/UnitBedChecks.jsx";
import ConditionalFormsPanel from "./notes/ConditionalFormsPanel.jsx";
import RegulationPlanPanel from "./students/RegulationPlanPanel.jsx";
import StaffReinforcementPanel from "./students/StaffReinforcementPanel.jsx";
import StaffCommunicationSupportPanel from "./students/StaffCommunicationSupportPanel.jsx";
import StaffSelfAdvocacySupportPanel from "./students/StaffSelfAdvocacySupportPanel.jsx";
import StaffLifeSkillsSettingsPanel from "./students/StaffLifeSkillsSettingsPanel.jsx";
import StaffAboutMePanel from "./students/StaffAboutMePanel.jsx";
import StaffAlternativeAccessGuidePanel from "./students/StaffAlternativeAccessGuidePanel.jsx";
import StaffAacExpansionPanel from "./students/StaffAacExpansionPanel.jsx";
import StaffVisualCoveragePanel from "./students/StaffVisualCoveragePanel.jsx";
import StaffReleaseReadinessPanel from "./dashboard/StaffReleaseReadinessPanel.jsx";
import StaffGuiReviewPanel from "./dashboard/StaffGuiReviewPanel.jsx";
import SupabaseSyncPanel from "./settings/SupabaseSyncPanel.jsx";
import TemplateManager from "./setup/TemplateManager.jsx";
import PrototypeWarningPanel from "../app/PrototypeWarningPanel.jsx";
import DataHealthPanel from "./settings/DataHealthPanel.jsx";
import BackendArchitecturePanel from "./settings/BackendArchitecturePanel.jsx";
import BackendNormalizationStartPanel from "./settings/BackendNormalizationStartPanel.jsx";
import ComplianceReadinessPanel from "./settings/ComplianceReadinessPanel.jsx";
import PrototypeSafetyFooter from "../app/PrototypeSafetyFooter.jsx";



/** Render the chosen workflow; shared records are edited through callbacks. */
export default function StaffView({
  demoSeed,
  profiles,
  selectedProfile,
  selectedProfileId,
  templates,
  activities,
  datedSchedule,
  datedEvents,
  activityBank,
  choiceBoardItems,
  visualLibrary,
  progressGoals,
  weeklyProgressSummary,
  weeklyProgressReport,
  transitionSettings,
  accessibilityReview,
  staffSecurity,
  rolePermissions,
  reinforcementSettings,
  regulationPlan,
  communicationSupportSettings,
  selfAdvocacySupportSettings,
  lifeSkillsSettings,
  aboutMeProfile,
  aacExpansionSettings,
  supportObservations,
  handoffReport,
  dataHealth,
  sessionNotes,
  supportEvents,
  firstThenBoard,
  displaySettings,
  selectedActivity,
  selectedActivityId,
  scheduleDate,
  onScheduleDateChange,
  documentationDate,
  dailyNote,
  copyStatus,
  exportStatus,
  importStatus,
  syncStatus,
  isSyncing,
  syncMetadata,
  hasUnsavedCloudChanges,
  syncReminder,
  session,
  authStatus,
  isAuthWorking,
  onSignIn,
  onSignUp,
  onGoogleSignIn,
  onSignOut,
  onDocumentationDateChange,
  onUpdateDailyNote,
  onCopyDailyNote,
  onDownloadDailyNote,
  onDownloadActivityCsv,
  onExportBackup,
  onImportBackup,
  importPreview,onCancelImport,onConfirmImport,
  onSaveCloudSnapshot,
  onLoadCloudSnapshot,
  onSelectProfile,
  onAddProfile,
  onUpdateProfile,
  onDeleteProfile,
  onDismissReview,
  onUpdateFirstThenBoard,
  onAddFirstThenToSchedule,
  onApplyDailyTemplate,
  onOpenStudentMode,
  onSaveCurrentScheduleAsTemplate,
  onApplyTemplateToProfile,
  onDeleteTemplate,
  onAddActivity,
  onAddChoiceToBank,
  onAddBoardItem,
  onAddVisualLibraryItem,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onDownloadWeeklyReport,
  onUpdateTransitionSettings,
  onUpdateReinforcementSettings,
  onUpdateRegulationPlan,
  onUpdateCommunicationSupportSettings,
  onUpdateSelfAdvocacySupportSettings,
  onUpdateLifeSkillsSettings,
  onUpdateAacExpansionSettings,
  onUpdateAboutMeProfile,
  onAddSupportObservation,
  onUpdateTracking,
  onRecordCare,
  onSetCareSelfReport,
  onSaveCareSchedule,
  onSaveCarePlan,
  onRecordCareReview,
  onSaveHandoffReview,
  reviewContext,
  onSaveUnitNight,
  onSaveUnitRoster,
  onRecordUnitCheck,
  onSaveSubmission,
  onUpdateFormWorkspace,
  onAddSessionNote,
  onDownloadHandoffReport,
  onDownloadNormalizedExport,
  onUpdateAccessibilityReview,
  onUpdateStaffSecurity,
  onLockStaff,
  onUpdateRolePermissions,
  onApplyCurrentScheduleToTomorrow,
  onApplyCurrentScheduleToWeek,
  onDownloadGoalCsv,
  onDownloadSupportEventCsv,
  onDownloadPromptCsv,
  onExportSingleProfile,
  onUpdateVisualLibraryItem,
  onDeleteVisualLibraryItem,
  onResetVisualLibrary,
  onUpdateBoardItem,
  onDeleteBoardItem,
  onResetBoardItems,
  onUpdateBankChoice,
  onSaveActivityToBank,
  onAddBankChoiceToSchedule,
  onDeleteBankChoice,
  onSelectActivity,
  onMoveActivity,
  onUpdateActivity,
  onUpdateStep,
  onAddStep,
  onDeleteStep,
  onMoveStep,
  onDeleteActivity,
  onResetDemo,
  onClearSchedule,
}) {
/** Storage adapter enforces isolation; training and assignments are fictional. */
  const [rawTraining,setRawTraining]=useLocalStorage("training-v1",demoSeed?.training??emptyTraining());
  const trainingState=useMemo(()=>normalizeTraining(rawTraining),[rawTraining]);
  const [rawAssignments,setRawAssignments]=useLocalStorage("staff-assignments-v1",demoSeed?.assignments??[]);
  // Normalize immutable inputs once per change; authenticated planning is unavailable.
  const assignmentRows=useMemo(()=>deploymentMode==="demo"?normalizeAssignments(rawAssignments):[],[rawAssignments]);
  const [quickPreferences,setQuickPreferences]=useLocalStorage("staff-quick-actions-v1",{});
/** Quick-action preferences are navigation customization, not authorization. */
  const quickRole=rolePermissions?.activeRole??"admin";
  const quickActions=resolveQuickActions(quickPreferences,quickRole);
  const [landingPreferences,setLandingPreferences]=useLocalStorage("staff-landing-v1",defaultStaffLanding);
/** Only fictional scenarios select a landing page; authenticated starts on dashboard. */
  const [activeStaffTab, setActiveStaffTab] = useState(()=>deploymentMode==="demo"?(demoSeed?.scenario.staffPage??resolveStaffLanding(landingPreferences,rolePermissions?.activeRole)):"dashboard");

  return (
    <div className="staff-view af-staff-workspace">
      <StaffNavigation profiles={profiles} selectedProfileId={selectedProfileId} onSelectProfile={onSelectProfile} active={activeStaffTab} onNavigate={setActiveStaffTab}/>
      <div className="af-staff-content" data-staff-page={activeStaffTab}>

{activeStaffTab === "dashboard" ? (
      <StaffDashboardPanel
        selectedProfile={selectedProfile}
        activities={activities}
        dailyNote={dailyNote}
        documentationDate={documentationDate}
        scheduleDate={scheduleDate}
        upcomingAssignmentCount={upcomingAssignments(assignmentRows,selectedProfileId,Date.now()).length}
        quickActions={quickActions}
        onChangeQuickActions={deploymentMode==="demo"?ids=>setQuickPreferences(current=>({...current,[quickRole]:ids})):undefined}
        supportEvents={supportEvents}
        weeklyProgressSummary={weeklyProgressSummary}
        hasUnsavedCloudChanges={hasUnsavedCloudChanges}
        syncMetadata={syncMetadata}
        onOpenStudentMode={onOpenStudentMode}
        onGoToTab={setActiveStaffTab}
      />
) : null}

{activeStaffTab === "assignments" ? (deploymentMode==="demo"?<AssignmentPlanner key={selectedProfileId} profiles={profiles} selectedProfileId={selectedProfileId} rows={assignmentRows} trainingModules={[sampleModule,...trainingState.modules]} trainingAssignments={trainingState.assignments} trainingAttempts={trainingState.attempts} onAdd={items=>setRawAssignments(current=>addAssignments(normalizeAssignments(current),items))} onCancel={id=>setRawAssignments(current=>cancelAssignment(normalizeAssignments(current),id,Date.now()))}/>:<section className="panel"><h2>Staff assignments</h2><p>Authenticated planning requires staff identities and organization authorization.</p></section>) : null}

{activeStaffTab === "setup" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-setup-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Setup</p>
      <h2 id="staff-setup-heading">Guided setup</h2>
      <p>Use this path when setting up AccessFlow for a new student/client.</p>
    </div>

    <ToolGroup staff
      title="Guided setup wizard"
      description="Fast path for creating choices and testing Student Mode"
      defaultOpen
    >
      <StaffSetupWizard
        selectedProfile={selectedProfile}
        activityBank={activityBank}
        activities={activities}
        onUpdateProfile={onUpdateProfile}
        onAddChoiceToBank={onAddChoiceToBank}
        onAddBankChoiceToSchedule={onAddBankChoiceToSchedule}
        onOpenStudentMode={onOpenStudentMode}
      />
    </ToolGroup>
  </section>
) : null}

{activeStaffTab === "students" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-students-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Members</p>
      <h2 id="staff-students-heading">Profile and settings</h2>
      <p>Edit the member profile first. Open presets or advanced support settings only when needed.</p>
    </div>

    <ToolGroup staff
      title="Member profile and display settings"
      description="Edit the selected member and their day-to-day access preferences"
      defaultOpen
    >
      <ProfileManager
        profiles={profiles}
        selectedProfile={selectedProfile}
        selectedProfileId={selectedProfileId}
        onSelectProfile={onSelectProfile}
        onAddProfile={onAddProfile}
        onUpdateProfile={onUpdateProfile}
        onDeleteProfile={onDeleteProfile}
        displaySettings={displaySettings}
      />
    </ToolGroup>

    <ToolGroup staff title="Member interface presets" description="Choose a starting layout and support tools when needed">
      <FeaturePresetPanel
        selectedProfile={selectedProfile}
        onUpdateProfile={onUpdateProfile}
        onOpenStudentMode={onOpenStudentMode}
      />

      <StudentModePresetPanel
        selectedProfile={selectedProfile}
        displaySettings={displaySettings}
        onUpdateProfile={onUpdateProfile}
        onOpenStudentMode={onOpenStudentMode}
      />
    </ToolGroup>

    <ToolGroup staff
      title="About Me, access needs, and templates"
      description="Student identity, access guidance, saved schedule templates, and transition settings"
    >
      <StaffAboutMePanel
        aboutMeProfile={aboutMeProfile}
        onUpdateAboutMeProfile={onUpdateAboutMeProfile}
      />

      <StaffAlternativeAccessGuidePanel displaySettings={displaySettings} />

      <TemplateManager
        templates={templates}
        selectedProfile={selectedProfile}
        onSaveCurrentScheduleAsTemplate={onSaveCurrentScheduleAsTemplate}
        onApplyTemplateToProfile={onApplyTemplateToProfile}
        onDeleteTemplate={onDeleteTemplate}
      />

      <StaffTransitionSettingsPanel
        transitionSettings={transitionSettings}
        onUpdateTransitionSettings={onUpdateTransitionSettings}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Motivation, regulation, and recommendations"
      description="Rewards, regulation plan, and staff recommendations"
    >
      <ProfileRecommendationsPanel
        displaySettings={displaySettings}
        accessibilityReview={accessibilityReview}
        transitionSettings={transitionSettings}
        reinforcementSettings={reinforcementSettings}
      />

      <StaffReinforcementPanel
        reinforcementSettings={reinforcementSettings}
        onUpdateReinforcementSettings={onUpdateReinforcementSettings}
      />

      <RegulationPlanPanel
        regulationPlan={regulationPlan}
        onUpdateRegulationPlan={onUpdateRegulationPlan}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Communication, AAC, self-advocacy, and life skills"
      description="Deeper Talk, Help, AAC, community, and vocational settings"
    >
      <StaffVisualCoveragePanel
        aacExpansionSettings={aacExpansionSettings}
        communicationSupportSettings={communicationSupportSettings}
        selfAdvocacySupportSettings={selfAdvocacySupportSettings}
        lifeSkillsSettings={lifeSkillsSettings}
        onUpdateAacExpansionSettings={onUpdateAacExpansionSettings}
        onUpdateCommunicationSupportSettings={onUpdateCommunicationSupportSettings}
        onUpdateSelfAdvocacySupportSettings={onUpdateSelfAdvocacySupportSettings}
        onUpdateLifeSkillsSettings={onUpdateLifeSkillsSettings}
      />

      <StaffCommunicationSupportPanel
        communicationSupportSettings={communicationSupportSettings}
        visualLibrary={visualLibrary}
        onUpdateCommunicationSupportSettings={onUpdateCommunicationSupportSettings}
      />

      <StaffSelfAdvocacySupportPanel
        selfAdvocacySupportSettings={selfAdvocacySupportSettings}
        visualLibrary={visualLibrary}
        onUpdateSelfAdvocacySupportSettings={onUpdateSelfAdvocacySupportSettings}
      />

      <StaffAacExpansionPanel
        aacExpansionSettings={aacExpansionSettings}
        visualLibrary={visualLibrary}
        onUpdateAacExpansionSettings={onUpdateAacExpansionSettings}
      />

      <StaffLifeSkillsSettingsPanel
        lifeSkillsSettings={lifeSkillsSettings}
        visualLibrary={visualLibrary}
        onUpdateLifeSkillsSettings={onUpdateLifeSkillsSettings}
      />
    </ToolGroup>
  </section>
) : null}

{activeStaffTab === "choices" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-choices-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Choices</p>
      <h2 id="staff-choices-heading">Schedule choices and Talk buttons</h2>
      <p>Create approved activities students can add, communication buttons, and visual supports.</p>
    </div>

    <ToolGroup staff
      title="Student schedule choices"
      description="Approved activity cards the student can add from Schedule or Add"
      defaultOpen
    >
      <StaffChoiceBankPanel
        selectedProfile={selectedProfile}
        activityBank={activityBank}
        onAddChoiceToBank={onAddChoiceToBank}
        onUpdateBankChoice={onUpdateBankChoice}
        onAddBankChoiceToSchedule={onAddBankChoiceToSchedule}
        onDeleteBankChoice={onDeleteBankChoice}
      />

      <ActivitySearchPanel
        activities={activities}
        activityBank={activityBank}
        onSelectActivity={onSelectActivity}
        onAddBankChoiceToSchedule={onAddBankChoiceToSchedule}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Talk board and First / Then"
      description="Communication board buttons and quick First / Then setup"
    >
      <StaffChoiceBoardManager
        boardItems={choiceBoardItems}
        onAddBoardItem={onAddBoardItem}
        onUpdateBoardItem={onUpdateBoardItem}
        onDeleteBoardItem={onDeleteBoardItem}
        onResetBoardItems={onResetBoardItems}
      />

      <FirstThenBoardManager
        activityBank={activityBank}
        firstThenBoard={firstThenBoard}
        onUpdateFirstThenBoard={onUpdateFirstThenBoard}
        onAddFirstThenToSchedule={onAddFirstThenToSchedule}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Visual library and icons"
      description="Saved visuals, uploaded images, emojis, and Font Awesome icons"
    >
      <StaffIconLibraryPanel onAddVisualLibraryItem={onAddVisualLibraryItem} />

      <StaffVisualLibraryPanel
        selectedProfile={selectedProfile}
        visualLibrary={visualLibrary}
        onAddVisualLibraryItem={onAddVisualLibraryItem}
        onUpdateVisualLibraryItem={onUpdateVisualLibraryItem}
        onDeleteVisualLibraryItem={onDeleteVisualLibraryItem}
        onResetVisualLibrary={onResetVisualLibrary}
      />
    </ToolGroup>
  </section>
) : null}

{activeStaffTab === "schedule" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-schedule-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Schedule</p>
      <h2 id="staff-schedule-heading">Today’s schedule</h2>
      <p>Add one-time activities or edit today’s assigned activities.</p>
    </div>

    <ToolGroup staff
      title="Date, print, and routine shortcuts"
      description="Pick the day, print the visual schedule, and apply routine templates"
      defaultOpen
    >
      <ScheduleDatePicker
        scheduleDate={scheduleDate}
        onScheduleDateChange={onScheduleDateChange}
      />

      <PrintSchedulePanel activities={activities} />

      <RoutineTemplatePanel
        onApplyDailyTemplate={onApplyDailyTemplate}
        onApplyCurrentScheduleToTomorrow={onApplyCurrentScheduleToTomorrow}
        onApplyCurrentScheduleToWeek={onApplyCurrentScheduleToWeek}
      />

      <DailyTemplateButtons onApplyDailyTemplate={onApplyDailyTemplate} />
    </ToolGroup>

    <ToolGroup staff
      title="Review and add activities"
      description="Review student-created items and add staff-created activities"
    >
      <ReviewQueuePanel
        activities={activities}
        onSelectActivity={onSelectActivity}
        onSaveActivityToBank={onSaveActivityToBank}
        onDismissReview={onDismissReview}
      />

      <AddActivityForm onAddActivity={onAddActivity} />
    </ToolGroup>

    <ToolGroup staff
      title="Edit schedule and steps"
      description="Select an activity, reorder items, edit steps, and save reusable choices"
    >
      <div className="workspace-grid staff-grid">
        <StaffActivityList
          activities={activities}
          selectedActivityId={selectedActivityId}
          onSelectActivity={onSelectActivity}
          onMoveActivity={onMoveActivity}
          onDeleteActivity={onDeleteActivity}
        />

        <StaffActivityEditor
          activity={selectedActivity}
          visualLibrary={visualLibrary}
          onSaveVisualToLibrary={onAddVisualLibraryItem}
          onUpdateActivity={onUpdateActivity}
          onUpdateStep={onUpdateStep}
          onAddStep={onAddStep}
          onDeleteStep={onDeleteStep}
          onMoveStep={onMoveStep}
          onSaveActivityToBank={onSaveActivityToBank}
          onDeleteActivity={onDeleteActivity}
        />
      </div>
    </ToolGroup>
  </section>
) : null}

{activeStaffTab === "notes" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-notes-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Notes</p>
      <h2 id="staff-notes-heading">Daily documentation</h2>
      <p>Write daily notes, capture session observations and review goals. Use Residential care or Forms & tracking for quantitative records.</p>
    </div>

    <ToolGroup staff
      title="Daily note"
      description="Write, copy, and download the daily documentation note"
      defaultOpen
    >
      {!datedSchedule.recorded?<p className="field-help">No saved schedule exists for this documentation date. Undated legacy activities are not included in this note.</p>:null}
      <DocumentationPanel
        profile={selectedProfile}
        activities={datedSchedule.activities}
        documentationDate={documentationDate}
        dailyNote={dailyNote}
        supportEvents={datedEvents}
        copyStatus={copyStatus}
        onDocumentationDateChange={onDocumentationDateChange}
        onUpdateDailyNote={onUpdateDailyNote}
        onCopyDailyNote={onCopyDailyNote}
        onDownloadDailyNote={onDownloadDailyNote}
        onDownloadActivityCsv={onDownloadActivityCsv}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Goals and accessibility review"
      description="Track goals and review access supports"
    >
      <StaffGoalPanel
        goals={progressGoals}
        activities={activities}
        activityBank={activityBank}
        onAddGoal={onAddGoal}
        onUpdateGoal={onUpdateGoal}
        onDeleteGoal={onDeleteGoal}
      />

      <AccessibilityReviewPanel
        accessibilityReview={accessibilityReview}
        onUpdateAccessibilityReview={onUpdateAccessibilityReview}
      />
    </ToolGroup>




    <ToolGroup staff
      title="Session notes, observations, and event log"
      description="Capture staff observations and review support events"
    >
      <SessionNoteWizardPanel onAddSessionNote={onAddSessionNote} />

      <StaffObservationLogPanel
        activities={activities}
        onAddSupportObservation={onAddSupportObservation}
      />

      <EventLogPanel events={supportEvents} />
    </ToolGroup>
  </section>
) : null}

{activeStaffTab === "care" ? (
  <section className="staff-tab-screen" aria-label="Residential care">
      <ResidentialCarePanel key={selectedProfileId} profile={selectedProfile} onRecord={onRecordCare} onSetSelfReport={onSetCareSelfReport} onSaveSchedule={onSaveCareSchedule} onSaveCarePlan={onSaveCarePlan} onRecordReview={onRecordCareReview} reviewContext={reviewContext}/>
  </section>
) : null}
{activeStaffTab === "bedchecks" ? <UnitBedChecks profiles={profiles} onSave={onSaveUnitNight} onSaveRoster={onSaveUnitRoster} onRecord={onRecordUnitCheck} initialDate={demoSeed?.bedCheckDate}/> : null}
{activeStaffTab === "forms" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-forms-heading">
    <div className="focus-header"><p className="eyebrow">Daily work</p><h2 id="staff-forms-heading">Forms & tracking</h2><p>Record structured observations, measurements and event data.</p></div>
    <ToolGroup staff title="Conditional documentation forms" description="Complete or design a form" defaultOpen>
      <ConditionalFormsPanel key={selectedProfileId} profile={selectedProfile} onSaveSubmission={onSaveSubmission} onUpdateFormWorkspace={onUpdateFormWorkspace} reviewContext={reviewContext} />
    </ToolGroup>
    <ToolGroup staff title="Structured measurements, timers and counters" description="Record fictional quantitative observations">
      <StructuredTrackingPanel key={selectedProfileId} profile={selectedProfile} onUpdateTracking={onUpdateTracking} />
    </ToolGroup>
  </section>
) : null}
{activeStaffTab === "reports" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-reports-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Reports</p>
      <h2 id="staff-reports-heading">Patterns and handoffs</h2>
      <p>Review weekly progress, support patterns, readiness, communication history, and handoff summaries.</p>
    </div>

    <ToolGroup staff
      title="Progress and handoff reports"
      description="Start with the selected member's dated handoff, then review weekly progress and caregiver summaries"
      defaultOpen
    >
      <label>Handoff date<input type="date" value={documentationDate} onChange={e=>{if(e.target.value)onDocumentationDateChange(e.target.value);}}/></label>
      <HandoffReportPanel
        key={selectedProfileId}
        profile={selectedProfile}
        date={documentationDate}
        reviewContext={reviewContext}
        onOpenForms={()=>setActiveStaffTab("forms")}
        onSaveReview={onSaveHandoffReview}
        handoffReport={handoffReport}
        onDownloadHandoffReport={onDownloadHandoffReport}
      />

      <WeeklyProgressPanel
        summary={weeklyProgressSummary}
        report={weeklyProgressReport}
        onDownloadWeeklyReport={onDownloadWeeklyReport}
      />

      <CaregiverHandoffPanel
        selectedProfile={selectedProfile}
        lifeSkillsSettings={lifeSkillsSettings}
      />

      <AboutMeExportPanel
        selectedProfile={selectedProfile}
        aboutMeProfile={aboutMeProfile}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Communication and support patterns"
      description="Communication history, activity support patterns, readiness, and recommendations"
    >
      <CommunicationHistoryPanel supportEvents={supportEvents} />

      <ActivitySupportPatternPanel
        activities={activities}
        supportEvents={supportEvents}
        supportObservations={supportObservations}
      />

      <ActivityReadinessReviewPanel
        activities={activities}
        supportEvents={supportEvents}
        supportObservations={supportObservations}
      />

      <TryAgainLaterQueuePanel supportEvents={supportEvents} />

      <GoalSupportRecommendationsPanel
        supportEvents={supportEvents}
        progressGoals={progressGoals}
      />
    </ToolGroup>
  </section>
) : null}

{activeStaffTab === "save" ? (
  <section className="staff-tab-screen" aria-labelledby="staff-save-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Settings</p>
      <h2 id="staff-save-heading">Account, cloud, export, and security</h2>
      <p>Use these tools for account access, backup/export, security review, and prototype safety.</p>
    </div>

    {deploymentMode==="demo"?<ToolGroup staff title="Default staff landing pages" description="Choose a starting page for each fictional role preview">
      <section className="panel af-task-section"><p>Applies when Staff Mode opens. These browser-local preferences do not grant or restrict permissions.</p>
        <div className="af-adaptive-fields">{staffLandingRoles.map(([role,label])=><label key={role}>{label}<select value={resolveStaffLanding(landingPreferences,role)} onChange={e=>setLandingPreferences(current=>({...current,[role]:e.target.value}))}>{staffNavigation.flatMap(group=>group.items).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>)}</div>
      </section>
    </ToolGroup>:null}
    <ToolGroup staff
      title="Readiness and clutter review"
      description="Prototype readiness, interface clarity, and release checks"
    >
      <StaffReleaseReadinessPanel
        profiles={profiles}
        displaySettings={displaySettings}
        aacExpansionSettings={aacExpansionSettings}
        communicationSupportSettings={communicationSupportSettings}
        selfAdvocacySupportSettings={selfAdvocacySupportSettings}
        lifeSkillsSettings={lifeSkillsSettings}
        visualLibrary={visualLibrary}
        supportEvents={supportEvents}
      />

      <StaffGuiReviewPanel displaySettings={displaySettings} />
    </ToolGroup>

    <ToolGroup staff
      title="Prototype safety and data health"
      description="Review prototype warnings, data quality, and backend-readiness status"
      defaultOpen
    >
      <PrototypeWarningPanel />

      <DataHealthPanel
        dataHealth={dataHealth}
        onDownloadNormalizedExport={onDownloadNormalizedExport}
      />

      <BackendArchitecturePanel />

      <BackendNormalizationStartPanel dataHealth={dataHealth} />

      <ComplianceReadinessPanel />
    </ToolGroup>

    <ToolGroup staff
      title="Account and cloud sync"
      description="Staff sign-in, cloud snapshot save/load, and sync status"
    >
      <AuthPanel
        session={session}
        authStatus={authStatus}
        isAuthWorking={isAuthWorking}
        onSignIn={onSignIn}
        onSignUp={onSignUp}
        onGoogleSignIn={onGoogleSignIn}
        onSignOut={onSignOut}
      />

      <SupabaseSyncPanel
        session={session}
        syncStatus={syncStatus}
        isSyncing={isSyncing}
        syncMetadata={syncMetadata}
        hasUnsavedCloudChanges={hasUnsavedCloudChanges}
        syncReminder={syncReminder}
        onSaveCloudSnapshot={onSaveCloudSnapshot}
        onLoadCloudSnapshot={onLoadCloudSnapshot}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Security, permissions, and exports"
      description="PIN/security settings, role permissions, CSV exports, backup, and import"
    >
      <StaffSecurityPanel
        staffSecurity={staffSecurity}
        onUpdateStaffSecurity={onUpdateStaffSecurity}
        onLockStaff={onLockStaff}
      />

      <RolePermissionsPanel
        rolePermissions={rolePermissions}
        onUpdateRolePermissions={onUpdateRolePermissions}
      />

      <ExportUpgradePanel
        onDownloadGoalCsv={onDownloadGoalCsv}
        onDownloadSupportEventCsv={onDownloadSupportEventCsv}
        onDownloadPromptCsv={onDownloadPromptCsv}
        onExportSingleProfile={onExportSingleProfile}
      />

      <DataManagementPanel
        exportStatus={exportStatus}
        importStatus={importStatus}
        onExportBackup={onExportBackup}
        onImportBackup={onImportBackup}
        importPreview={importPreview} onCancelImport={onCancelImport} onConfirmImport={onConfirmImport}
      />
    </ToolGroup>

    <ToolGroup staff
      title="Danger zone"
      description="Reset demo data or clear the selected profile schedule"
    >
      <section className="panel controls-panel" aria-label="Schedule controls">
        <button type="button" className="secondary-button" onClick={onResetDemo}>
          Reset demo data
        </button>
        <button type="button" className="danger-button" onClick={onClearSchedule}>
          Clear selected profile schedule
        </button>
      </section>
    </ToolGroup>
  </section>
) : null}

      {activeStaffTab === "training" ? <TrainingPanel state={trainingState} setRaw={setRawTraining}/> : null}
      {activeStaffTab === "faq" ? <section className="staff-tab-screen"><HelpCenter audience="staff" availableRoutes={staffRouteIds} onNavigate={setActiveStaffTab}/>
    <ToolGroup staff
      title="Feature guide"
      description="Where each major tool lives in Staff Mode"
    >
      <StaffFeatureGuidePanel onGoToTab={setActiveStaffTab} />
    </ToolGroup>
      </section> : null}
      <PrototypeSafetyFooter mode="staff" />
      </div>
    </div>
  );
}
