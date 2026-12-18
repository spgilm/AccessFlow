# Repository inventory

Complete source and supporting paths for the member Phase 3 candidate. Run `npm run docs:inventory` for live declarations/imports and `npm run docs:audit` for index, path coverage and header gaps. Clean checkout expected. Header checks are heuristic and do not certify semantic review. See [current system](CURRENT_SYSTEM.md) and [maintenance](MAINTENANCE_GUIDE.md).

### `.github/workflows`

- [`.github/workflows/verify.yml`](../../.github/workflows/verify.yml)

### `database/fresh`

- [`database/fresh/20261208145128_accessflow_isolated_workspace_foundation.sql`](../../database/fresh/20261208145128_accessflow_isolated_workspace_foundation.sql)
- [`database/fresh/verify_workspace_isolation.sql`](../../database/fresh/verify_workspace_isolation.sql)

### `database`

- [`database/production-schema-notes.md`](../../database/production-schema-notes.md)
- [`database/supabase-schema.sql`](../../database/supabase-schema.sql)
- [`database/v20-normalized-schema.sql`](../../database/v20-normalized-schema.sql)
- [`database/v23-normalized-rls-policies.sql`](../../database/v23-normalized-rls-policies.sql)
- [`database/v39-normalized-backend-start.sql`](../../database/v39-normalized-backend-start.sql)
- [`database/v56-1-shared-staff-workspace-policies.sql`](../../database/v56-1-shared-staff-workspace-policies.sql)

### `public`

- [`public/manifest.webmanifest`](../../public/manifest.webmanifest)
- [`public/service-worker.js`](../../public/service-worker.js)

### `scripts`

- [`scripts/member-render-smoke.mjs`](../../scripts/member-render-smoke.mjs)
- [`scripts/benchmark-projection.mjs`](../../scripts/benchmark-projection.mjs)
- [`scripts/browser-smoke.mjs`](../../scripts/browser-smoke.mjs)
- [`scripts/docs-audit.mjs`](../../scripts/docs-audit.mjs)

### `src`

- [`src/App.jsx`](../../src/App.jsx)
- [`src/main.jsx`](../../src/main.jsx)
- [`src/styles.css`](../../src/styles.css)

### `src/assets`

- [`src/assets/member/choose-book.webp`](../../src/assets/member/choose-book.webp)
- [`src/assets/member/library-visit.webp`](../../src/assets/member/library-visit.webp)

### `src/components/app/ModeToggle.jsx`

- [`src/components/app/ModeToggle.jsx`](../../src/components/app/ModeToggle.jsx)

### `src/components/app/PresentationRoot.jsx`

- [`src/components/app/PresentationRoot.jsx`](../../src/components/app/PresentationRoot.jsx)

### `src/components/app/PrototypeSafetyFooter.jsx`

- [`src/components/app/PrototypeSafetyFooter.jsx`](../../src/components/app/PrototypeSafetyFooter.jsx)

### `src/components/app/PrototypeWarningPanel.jsx`

- [`src/components/app/PrototypeWarningPanel.jsx`](../../src/components/app/PrototypeWarningPanel.jsx)

### `src/components/app/StaffAccessPanel.jsx`

- [`src/components/app/StaffAccessPanel.jsx`](../../src/components/app/StaffAccessPanel.jsx)

### `src/components/app/StaffAuthGate.jsx`

- [`src/components/app/StaffAuthGate.jsx`](../../src/components/app/StaffAuthGate.jsx)

### `src/components/app/ThemeToggle.jsx`

- [`src/components/app/ThemeToggle.jsx`](../../src/components/app/ThemeToggle.jsx)

### `src/components/app/WorkspaceAdmission.jsx`

- [`src/components/app/WorkspaceAdmission.jsx`](../../src/components/app/WorkspaceAdmission.jsx)

### `src/components/app/WorkspaceHeader.jsx`

- [`src/components/app/WorkspaceHeader.jsx`](../../src/components/app/WorkspaceHeader.jsx)

### `src/components/shared/ActivityCard.jsx`

- [`src/components/shared/ActivityCard.jsx`](../../src/components/shared/ActivityCard.jsx)

### `src/components/shared/CareObservationForm.jsx`

- [`src/components/shared/CareObservationForm.jsx`](../../src/components/shared/CareObservationForm.jsx)

### `src/components/shared/EmojiPickerButton.jsx`

- [`src/components/shared/EmojiPickerButton.jsx`](../../src/components/shared/EmojiPickerButton.jsx)

### `src/components/shared/EmptyState.jsx`

- [`src/components/shared/EmptyState.jsx`](../../src/components/shared/EmptyState.jsx)

### `src/components/shared/HelpCenter.jsx`

- [`src/components/shared/HelpCenter.jsx`](../../src/components/shared/HelpCenter.jsx)

### `src/components/shared/IconSymbol.jsx`

- [`src/components/shared/IconSymbol.jsx`](../../src/components/shared/IconSymbol.jsx)

### `src/components/shared/PrintTextReport.jsx`

- [`src/components/shared/PrintTextReport.jsx`](../../src/components/shared/PrintTextReport.jsx)

### `src/components/shared/ProgressSummary.jsx`

- [`src/components/shared/ProgressSummary.jsx`](../../src/components/shared/ProgressSummary.jsx)

### `src/components/shared/RecordingReceipt.jsx`

- [`src/components/shared/RecordingReceipt.jsx`](../../src/components/shared/RecordingReceipt.jsx)

### `src/components/shared/ReportPeriodPicker.jsx`

- [`src/components/shared/ReportPeriodPicker.jsx`](../../src/components/shared/ReportPeriodPicker.jsx)

### `src/components/shared/ScheduleDatePicker.jsx`

- [`src/components/shared/ScheduleDatePicker.jsx`](../../src/components/shared/ScheduleDatePicker.jsx)

### `src/components/shared/TimerButton.jsx`

- [`src/components/shared/TimerButton.jsx`](../../src/components/shared/TimerButton.jsx)

### `src/components/shared/ToolGroup.jsx`

- [`src/components/shared/ToolGroup.jsx`](../../src/components/shared/ToolGroup.jsx)

### `src/components/shared/VisualEditor.jsx`

- [`src/components/shared/VisualEditor.jsx`](../../src/components/shared/VisualEditor.jsx)

### `src/components/shared/VisualSupport.jsx`

- [`src/components/shared/VisualSupport.jsx`](../../src/components/shared/VisualSupport.jsx)

### `src/components/shared/WorkflowTabs.jsx`

- [`src/components/shared/WorkflowTabs.jsx`](../../src/components/shared/WorkflowTabs.jsx)
- [`src/components/shared/SupportChoiceGrid.jsx`](../../src/components/shared/SupportChoiceGrid.jsx)
- [`src/components/shared/AdditionalPartnerPreferences.jsx`](../../src/components/shared/AdditionalPartnerPreferences.jsx)
- [`src/components/shared/PreferencePreview.jsx`](../../src/components/shared/PreferencePreview.jsx)

### `src/components/staff/StaffNavigation.jsx`

- [`src/components/staff/StaffNavigation.jsx`](../../src/components/staff/StaffNavigation.jsx)

### `src/components/staff/StaffView.jsx`

- [`src/components/staff/StaffView.jsx`](../../src/components/staff/StaffView.jsx)

### `src/components/staff/choices`

- [`src/components/staff/choices/ActivitySearchPanel.jsx`](../../src/components/staff/choices/ActivitySearchPanel.jsx)
- [`src/components/staff/choices/FirstThenBoardManager.jsx`](../../src/components/staff/choices/FirstThenBoardManager.jsx)
- [`src/components/staff/choices/StaffChoiceBankPanel.jsx`](../../src/components/staff/choices/StaffChoiceBankPanel.jsx)
- [`src/components/staff/choices/StaffChoiceBoardManager.jsx`](../../src/components/staff/choices/StaffChoiceBoardManager.jsx)
- [`src/components/staff/choices/StaffIconLibraryPanel.jsx`](../../src/components/staff/choices/StaffIconLibraryPanel.jsx)
- [`src/components/staff/choices/StaffVisualChoiceEditor.jsx`](../../src/components/staff/choices/StaffVisualChoiceEditor.jsx)
- [`src/components/staff/choices/StaffVisualLibraryPanel.jsx`](../../src/components/staff/choices/StaffVisualLibraryPanel.jsx)

### `src/components/staff/dashboard`

- [`src/components/staff/dashboard/StaffDashboardPanel.jsx`](../../src/components/staff/dashboard/StaffDashboardPanel.jsx)
- [`src/components/staff/dashboard/StaffFeatureGuidePanel.jsx`](../../src/components/staff/dashboard/StaffFeatureGuidePanel.jsx)
- [`src/components/staff/dashboard/StaffGuiReviewPanel.jsx`](../../src/components/staff/dashboard/StaffGuiReviewPanel.jsx)
- [`src/components/staff/dashboard/StaffReleaseReadinessPanel.jsx`](../../src/components/staff/dashboard/StaffReleaseReadinessPanel.jsx)

### `src/components/staff/notes`

- [`src/components/staff/notes/AccessibilityReviewPanel.jsx`](../../src/components/staff/notes/AccessibilityReviewPanel.jsx)
- [`src/components/staff/notes/BedCheckCell.jsx`](../../src/components/staff/notes/BedCheckCell.jsx)
- [`src/components/staff/notes/BedCheckMatrix.jsx`](../../src/components/staff/notes/BedCheckMatrix.jsx)
- [`src/components/staff/notes/BedCheckRecording.jsx`](../../src/components/staff/notes/BedCheckRecording.jsx)
- [`src/components/staff/notes/BedCheckReports.jsx`](../../src/components/staff/notes/BedCheckReports.jsx)
- [`src/components/staff/notes/BedCheckRoster.jsx`](../../src/components/staff/notes/BedCheckRoster.jsx)
- [`src/components/staff/notes/CarePlanRegisterPanel.jsx`](../../src/components/staff/notes/CarePlanRegisterPanel.jsx)
- [`src/components/staff/notes/CareReviewEditor.jsx`](../../src/components/staff/notes/CareReviewEditor.jsx)
- [`src/components/staff/notes/CareSchedulePanel.jsx`](../../src/components/staff/notes/CareSchedulePanel.jsx)
- [`src/components/staff/notes/ConditionalFormsPanel.jsx`](../../src/components/staff/notes/ConditionalFormsPanel.jsx)
- [`src/components/staff/notes/ConditionalQuestionInput.jsx`](../../src/components/staff/notes/ConditionalQuestionInput.jsx)
- [`src/components/staff/notes/DescriptiveFormHistory.jsx`](../../src/components/staff/notes/DescriptiveFormHistory.jsx)
- [`src/components/staff/notes/DocumentationPanel.jsx`](../../src/components/staff/notes/DocumentationPanel.jsx)
- [`src/components/staff/notes/EventLogPanel.jsx`](../../src/components/staff/notes/EventLogPanel.jsx)
- [`src/components/staff/notes/FormDesigner.jsx`](../../src/components/staff/notes/FormDesigner.jsx)
- [`src/components/staff/notes/FormObservationContext.jsx`](../../src/components/staff/notes/FormObservationContext.jsx)
- [`src/components/staff/notes/QuantitativeAmendmentEditor.jsx`](../../src/components/staff/notes/QuantitativeAmendmentEditor.jsx)
- [`src/components/staff/notes/ResidentialCarePanel.jsx`](../../src/components/staff/notes/ResidentialCarePanel.jsx)
- [`src/components/staff/notes/SessionNoteWizardPanel.jsx`](../../src/components/staff/notes/SessionNoteWizardPanel.jsx)
- [`src/components/staff/notes/StaffGoalPanel.jsx`](../../src/components/staff/notes/StaffGoalPanel.jsx)
- [`src/components/staff/notes/StaffObservationLogPanel.jsx`](../../src/components/staff/notes/StaffObservationLogPanel.jsx)
- [`src/components/staff/notes/StructuredTrackingPanel.jsx`](../../src/components/staff/notes/StructuredTrackingPanel.jsx)
- [`src/components/staff/notes/SubmittedForm.jsx`](../../src/components/staff/notes/SubmittedForm.jsx)
- [`src/components/staff/notes/UnitBedChecks.jsx`](../../src/components/staff/notes/UnitBedChecks.jsx)
- [`src/components/staff/notes/bedCheckLabels.js`](../../src/components/staff/notes/bedCheckLabels.js)
- [`src/components/staff/notes/BedCheckRecordingCards.jsx`](../../src/components/staff/notes/BedCheckRecordingCards.jsx)

### `src/components/staff/operations`

- [`src/components/staff/operations/AssignmentPlanner.jsx`](../../src/components/staff/operations/AssignmentPlanner.jsx)

### `src/components/staff/reports`

- [`src/components/staff/reports/AboutMeExportPanel.jsx`](../../src/components/staff/reports/AboutMeExportPanel.jsx)
- [`src/components/staff/reports/ActivityReadinessReviewPanel.jsx`](../../src/components/staff/reports/ActivityReadinessReviewPanel.jsx)
- [`src/components/staff/reports/ActivitySupportPatternPanel.jsx`](../../src/components/staff/reports/ActivitySupportPatternPanel.jsx)
- [`src/components/staff/reports/CaregiverHandoffPanel.jsx`](../../src/components/staff/reports/CaregiverHandoffPanel.jsx)
- [`src/components/staff/reports/CommunicationHistoryPanel.jsx`](../../src/components/staff/reports/CommunicationHistoryPanel.jsx)
- [`src/components/staff/reports/GoalSupportRecommendationsPanel.jsx`](../../src/components/staff/reports/GoalSupportRecommendationsPanel.jsx)
- [`src/components/staff/reports/HandoffReportPanel.jsx`](../../src/components/staff/reports/HandoffReportPanel.jsx)
- [`src/components/staff/reports/HandoffReviewHistory.jsx`](../../src/components/staff/reports/HandoffReviewHistory.jsx)
- [`src/components/staff/reports/StaffReportsScreen.jsx`](../../src/components/staff/reports/StaffReportsScreen.jsx)
- [`src/components/staff/reports/TryAgainLaterQueuePanel.jsx`](../../src/components/staff/reports/TryAgainLaterQueuePanel.jsx)
- [`src/components/staff/reports/WeeklyProgressPanel.jsx`](../../src/components/staff/reports/WeeklyProgressPanel.jsx)

### `src/components/staff/schedule`

- [`src/components/staff/schedule/AddActivityForm.jsx`](../../src/components/staff/schedule/AddActivityForm.jsx)
- [`src/components/staff/schedule/DailyTemplateButtons.jsx`](../../src/components/staff/schedule/DailyTemplateButtons.jsx)
- [`src/components/staff/schedule/PrintSchedulePanel.jsx`](../../src/components/staff/schedule/PrintSchedulePanel.jsx)
- [`src/components/staff/schedule/ReviewQueuePanel.jsx`](../../src/components/staff/schedule/ReviewQueuePanel.jsx)
- [`src/components/staff/schedule/RoutineTemplatePanel.jsx`](../../src/components/staff/schedule/RoutineTemplatePanel.jsx)
- [`src/components/staff/schedule/StaffActivityEditor.jsx`](../../src/components/staff/schedule/StaffActivityEditor.jsx)
- [`src/components/staff/schedule/StaffActivityList.jsx`](../../src/components/staff/schedule/StaffActivityList.jsx)

### `src/components/staff/settings`

- [`src/components/staff/settings/AuthPanel.jsx`](../../src/components/staff/settings/AuthPanel.jsx)
- [`src/components/staff/settings/BackendArchitecturePanel.jsx`](../../src/components/staff/settings/BackendArchitecturePanel.jsx)
- [`src/components/staff/settings/BackendNormalizationStartPanel.jsx`](../../src/components/staff/settings/BackendNormalizationStartPanel.jsx)
- [`src/components/staff/settings/BackupReviewDiagnostics.jsx`](../../src/components/staff/settings/BackupReviewDiagnostics.jsx)
- [`src/components/staff/settings/ComplianceReadinessPanel.jsx`](../../src/components/staff/settings/ComplianceReadinessPanel.jsx)
- [`src/components/staff/settings/DataHealthPanel.jsx`](../../src/components/staff/settings/DataHealthPanel.jsx)
- [`src/components/staff/settings/DataManagementPanel.jsx`](../../src/components/staff/settings/DataManagementPanel.jsx)
- [`src/components/staff/settings/ExportUpgradePanel.jsx`](../../src/components/staff/settings/ExportUpgradePanel.jsx)
- [`src/components/staff/settings/RolePermissionsPanel.jsx`](../../src/components/staff/settings/RolePermissionsPanel.jsx)
- [`src/components/staff/settings/StaffSecurityPanel.jsx`](../../src/components/staff/settings/StaffSecurityPanel.jsx)
- [`src/components/staff/settings/SupabaseSyncPanel.jsx`](../../src/components/staff/settings/SupabaseSyncPanel.jsx)

### `src/components/staff/setup`

- [`src/components/staff/setup/FeaturePresetPanel.jsx`](../../src/components/staff/setup/FeaturePresetPanel.jsx)
- [`src/components/staff/setup/MemberDisplaySettings.jsx`](../../src/components/staff/setup/MemberDisplaySettings.jsx)
- [`src/components/staff/setup/MemberIndependenceSettings.jsx`](../../src/components/staff/setup/MemberIndependenceSettings.jsx)
- [`src/components/staff/setup/ProfileManager.jsx`](../../src/components/staff/setup/ProfileManager.jsx)
- [`src/components/staff/setup/ProfileRecommendationsPanel.jsx`](../../src/components/staff/setup/ProfileRecommendationsPanel.jsx)
- [`src/components/staff/setup/StaffSetupWizard.jsx`](../../src/components/staff/setup/StaffSetupWizard.jsx)
- [`src/components/staff/setup/StudentModePresetPanel.jsx`](../../src/components/staff/setup/StudentModePresetPanel.jsx)
- [`src/components/staff/setup/TemplateManager.jsx`](../../src/components/staff/setup/TemplateManager.jsx)

### `src/components/staff/students`

- [`src/components/staff/students/RegulationPlanPanel.jsx`](../../src/components/staff/students/RegulationPlanPanel.jsx)
- [`src/components/staff/students/StaffAacExpansionPanel.jsx`](../../src/components/staff/students/StaffAacExpansionPanel.jsx)
- [`src/components/staff/students/StaffAboutMePanel.jsx`](../../src/components/staff/students/StaffAboutMePanel.jsx)
- [`src/components/staff/students/StaffAlternativeAccessGuidePanel.jsx`](../../src/components/staff/students/StaffAlternativeAccessGuidePanel.jsx)
- [`src/components/staff/students/StaffCommunicationSupportPanel.jsx`](../../src/components/staff/students/StaffCommunicationSupportPanel.jsx)
- [`src/components/staff/students/StaffLifeSkillsSettingsPanel.jsx`](../../src/components/staff/students/StaffLifeSkillsSettingsPanel.jsx)
- [`src/components/staff/students/StaffReinforcementPanel.jsx`](../../src/components/staff/students/StaffReinforcementPanel.jsx)
- [`src/components/staff/students/StaffSelfAdvocacySupportPanel.jsx`](../../src/components/staff/students/StaffSelfAdvocacySupportPanel.jsx)
- [`src/components/staff/students/StaffTransitionSettingsPanel.jsx`](../../src/components/staff/students/StaffTransitionSettingsPanel.jsx)
- [`src/components/staff/students/StaffVisualCoveragePanel.jsx`](../../src/components/staff/students/StaffVisualCoveragePanel.jsx)

### `src/components/staff/training`

- [`src/components/staff/training/TrainingAssignments.jsx`](../../src/components/staff/training/TrainingAssignments.jsx)
- [`src/components/staff/training/TrainingPanel.jsx`](../../src/components/staff/training/TrainingPanel.jsx)

### `src/components/student/MemberIllustration.jsx`

- [`src/components/student/MemberIllustration.jsx`](../../src/components/student/MemberIllustration.jsx)

### `src/components/student/MemberNavigation.jsx`

- [`src/components/student/MemberNavigation.jsx`](../../src/components/student/MemberNavigation.jsx)

### `src/components/student/MemberSettings.jsx`

- [`src/components/student/MemberSettings.jsx`](../../src/components/student/MemberSettings.jsx)

### `src/components/student/MemberScene.jsx`

- [`src/components/student/MemberScene.jsx`](../../src/components/student/MemberScene.jsx)

### `src/components/student/SitewideArt.jsx`

- [`src/components/student/SitewideArt.jsx`](../../src/components/student/SitewideArt.jsx)

### `src/components/student/StudentView.jsx`

- [`src/components/student/StudentView.jsx`](../../src/components/student/StudentView.jsx)

### `src/components/student/StudentViewToggle.jsx`

- [`src/components/student/StudentViewToggle.jsx`](../../src/components/student/StudentViewToggle.jsx)

### `src/components/student/communication`

- [`src/components/student/communication/StudentAacCoreWordsPanel.jsx`](../../src/components/student/communication/StudentAacCoreWordsPanel.jsx)
- [`src/components/student/communication/StudentChoiceBoard.jsx`](../../src/components/student/communication/StudentChoiceBoard.jsx)
- [`src/components/student/communication/StudentCommunityAccessPanel.jsx`](../../src/components/student/communication/StudentCommunityAccessPanel.jsx)
- [`src/components/student/communication/StudentDecisionSupport.jsx`](../../src/components/student/communication/StudentDecisionSupport.jsx)
- [`src/components/student/communication/StudentFeelingsIntensityPanel.jsx`](../../src/components/student/communication/StudentFeelingsIntensityPanel.jsx)
- [`src/components/student/communication/StudentHelpRequestBuilder.jsx`](../../src/components/student/communication/StudentHelpRequestBuilder.jsx)
- [`src/components/student/communication/StudentPainBodyPanel.jsx`](../../src/components/student/communication/StudentPainBodyPanel.jsx)
- [`src/components/student/communication/StudentQuickPhrasesPanel.jsx`](../../src/components/student/communication/StudentQuickPhrasesPanel.jsx)
- [`src/components/student/communication/StudentScheduleChangeRequest.jsx`](../../src/components/student/communication/StudentScheduleChangeRequest.jsx)
- [`src/components/student/communication/StudentSensoryPanel.jsx`](../../src/components/student/communication/StudentSensoryPanel.jsx)
- [`src/components/student/communication/StudentSocialScriptsPanel.jsx`](../../src/components/student/communication/StudentSocialScriptsPanel.jsx)
- [`src/components/student/communication/StudentStuckPathway.jsx`](../../src/components/student/communication/StudentStuckPathway.jsx)
- [`src/components/student/communication/StudentVocationalTaskPanel.jsx`](../../src/components/student/communication/StudentVocationalTaskPanel.jsx)
- [`src/components/student/communication/StudentYesNoPanel.jsx`](../../src/components/student/communication/StudentYesNoPanel.jsx)
- [`src/components/student/communication/MemberMessageRehearsal.jsx`](../../src/components/student/communication/MemberMessageRehearsal.jsx)

### `src/components/student/games`

- [`src/components/student/games/ChoiceWheel.jsx`](../../src/components/student/games/ChoiceWheel.jsx)
- [`src/components/student/games/CreativePlayWorlds.jsx`](../../src/components/student/games/CreativePlayWorlds.jsx)
- [`src/components/student/games/EverydayPlayWorlds.jsx`](../../src/components/student/games/EverydayPlayWorlds.jsx)
- [`src/components/student/games/ExtraPlayWorld.jsx`](../../src/components/student/games/ExtraPlayWorld.jsx)
- [`src/components/student/games/MemberPlayLab.jsx`](../../src/components/student/games/MemberPlayLab.jsx)
- [`src/components/student/games/MemberPracticePanel.jsx`](../../src/components/student/games/MemberPracticePanel.jsx)
- [`src/components/student/games/PracticePlan.jsx`](../../src/components/student/games/PracticePlan.jsx)
- [`src/components/student/games/PracticeSpeechControls.jsx`](../../src/components/student/games/PracticeSpeechControls.jsx)
- [`src/components/student/games/SnackPractice.jsx`](../../src/components/student/games/SnackPractice.jsx)
- [`src/components/student/games/MusicPlayWorld.jsx`](../../src/components/student/games/MusicPlayWorld.jsx)
- [`src/components/student/games/PlayScenes.jsx`](../../src/components/student/games/PlayScenes.jsx)
- [`src/components/student/games/PlayWorldControls.jsx`](../../src/components/student/games/PlayWorldControls.jsx)
- [`src/components/student/games/StudentGamesPanel.jsx`](../../src/components/student/games/StudentGamesPanel.jsx)
- [`src/components/student/games/choiceWheel.css`](../../src/components/student/games/choiceWheel.css)
- [`src/components/student/games/CorePlayWorlds.jsx`](../../src/components/student/games/CorePlayWorlds.jsx)
- [`src/components/student/games/LaundryWorld.jsx`](../../src/components/student/games/LaundryWorld.jsx)
- [`src/components/student/games/OutingWorld.jsx`](../../src/components/student/games/OutingWorld.jsx)
- [`src/components/student/games/LunchWorld.jsx`](../../src/components/student/games/LunchWorld.jsx)

### `src/components/student/profile`

- [`src/components/student/profile/MemberGoalsPanel.jsx`](../../src/components/student/profile/MemberGoalsPanel.jsx)
- [`src/components/student/profile/MemberPersonalSpace.jsx`](../../src/components/student/profile/MemberPersonalSpace.jsx)
- [`src/components/student/profile/StudentAboutMePanel.jsx`](../../src/components/student/profile/StudentAboutMePanel.jsx)
- [`src/components/student/profile/StudentCheckInPanel.jsx`](../../src/components/student/profile/StudentCheckInPanel.jsx)
- [`src/components/student/profile/StudentRewardPanel.jsx`](../../src/components/student/profile/StudentRewardPanel.jsx)

### `src/components/student/schedule`

- [`src/components/student/schedule/FirstThenView.jsx`](../../src/components/student/schedule/FirstThenView.jsx)
- [`src/components/student/schedule/MemberDailyFocus.jsx`](../../src/components/student/schedule/MemberDailyFocus.jsx)
- [`src/components/student/schedule/StudentActivityDetail.jsx`](../../src/components/student/schedule/StudentActivityDetail.jsx)
- [`src/components/student/schedule/StudentChoiceBank.jsx`](../../src/components/student/schedule/StudentChoiceBank.jsx)
- [`src/components/student/schedule/StudentGuidedScheduleBuilder.jsx`](../../src/components/student/schedule/StudentGuidedScheduleBuilder.jsx)
- [`src/components/student/schedule/StudentInlineSteps.jsx`](../../src/components/student/schedule/StudentInlineSteps.jsx)
- [`src/components/student/schedule/StudentMakeActivity.jsx`](../../src/components/student/schedule/StudentMakeActivity.jsx)
- [`src/components/student/schedule/StudentScheduleBuilder.jsx`](../../src/components/student/schedule/StudentScheduleBuilder.jsx)
- [`src/components/student/schedule/StudentScheduleChoiceLauncher.jsx`](../../src/components/student/schedule/StudentScheduleChoiceLauncher.jsx)

### `src/components/student/support`

- [`src/components/student/support/StudentActivityPrepPanel.jsx`](../../src/components/student/support/StudentActivityPrepPanel.jsx)
- [`src/components/student/support/StudentActivityReflectionPanel.jsx`](../../src/components/student/support/StudentActivityReflectionPanel.jsx)
- [`src/components/student/support/StudentBreakPlan.jsx`](../../src/components/student/support/StudentBreakPlan.jsx)
- [`src/components/student/support/StudentCalmScreenPanel.jsx`](../../src/components/student/support/StudentCalmScreenPanel.jsx)
- [`src/components/student/support/StudentCommunicationRepairPanel.jsx`](../../src/components/student/support/StudentCommunicationRepairPanel.jsx)
- [`src/components/student/support/StudentRegulationPathway.jsx`](../../src/components/student/support/StudentRegulationPathway.jsx)
- [`src/components/student/support/StudentSupportPanel.jsx`](../../src/components/student/support/StudentSupportPanel.jsx)
- [`src/components/student/support/StudentSwitchScannerPanel.jsx`](../../src/components/student/support/StudentSwitchScannerPanel.jsx)
- [`src/components/student/support/StudentTransitionPanel.jsx`](../../src/components/student/support/StudentTransitionPanel.jsx)
- [`src/components/student/support/StudentTryAgainLaterPanel.jsx`](../../src/components/student/support/StudentTryAgainLaterPanel.jsx)
- [`src/components/student/support/StudentWaitingSupport.jsx`](../../src/components/student/support/StudentWaitingSupport.jsx)
- [`src/components/student/support/MemberCalmRoute.jsx`](../../src/components/student/support/MemberCalmRoute.jsx)

### `src/data`

- [`src/data/aacExpansion.js`](../../src/data/aacExpansion.js)
- [`src/data/aboutMeProfile.js`](../../src/data/aboutMeProfile.js)
- [`src/data/accessibilityReview.js`](../../src/data/accessibilityReview.js)
- [`src/data/activityTemplates.js`](../../src/data/activityTemplates.js)
- [`src/data/choiceBoardItems.js`](../../src/data/choiceBoardItems.js)
- [`src/data/communicationSupport.js`](../../src/data/communicationSupport.js)
- [`src/data/conditionalFormTemplates.js`](../../src/data/conditionalFormTemplates.js)
- [`src/data/descriptiveObservationStarters.js`](../../src/data/descriptiveObservationStarters.js)
- [`src/data/displaySettings.js`](../../src/data/displaySettings.js)
- [`src/data/featureMap.js`](../../src/data/featureMap.js)
- [`src/data/featurePresets.js`](../../src/data/featurePresets.js)
- [`src/data/helpContent.js`](../../src/data/helpContent.js)
- [`src/data/iconLibrary.js`](../../src/data/iconLibrary.js)
- [`src/data/independenceSettings.js`](../../src/data/independenceSettings.js)
- [`src/data/lifeSkillsSettings.js`](../../src/data/lifeSkillsSettings.js)
- [`src/data/presentationScenarios.js`](../../src/data/presentationScenarios.js)
- [`src/data/progressGoals.js`](../../src/data/progressGoals.js)
- [`src/data/regulationPlan.js`](../../src/data/regulationPlan.js)
- [`src/data/reinforcementSettings.js`](../../src/data/reinforcementSettings.js)
- [`src/data/rolePermissions.js`](../../src/data/rolePermissions.js)
- [`src/data/securitySettings.js`](../../src/data/securitySettings.js)
- [`src/data/selfAdvocacySupport.js`](../../src/data/selfAdvocacySupport.js)
- [`src/data/starterActivities.js`](../../src/data/starterActivities.js)
- [`src/data/starterProfiles.js`](../../src/data/starterProfiles.js)
- [`src/data/starterTemplates.js`](../../src/data/starterTemplates.js)
- [`src/data/studentActivityLibrary.js`](../../src/data/studentActivityLibrary.js)
- [`src/data/transitionSettings.js`](../../src/data/transitionSettings.js)
- [`src/data/visualLibrary.js`](../../src/data/visualLibrary.js)
- [`src/data/workspaceNavigation.js`](../../src/data/workspaceNavigation.js)
- [`src/data/communicationRepairMessages.js`](../../src/data/communicationRepairMessages.js)
- [`src/data/accommodationChoices.js`](../../src/data/accommodationChoices.js)

### `src/hooks`

- [`src/hooks/presentationStorage.js`](../../src/hooks/presentationStorage.js)
- [`src/hooks/useActivityBankActions.js`](../../src/hooks/useActivityBankActions.js)
- [`src/hooks/useAuthActions.js`](../../src/hooks/useAuthActions.js)
- [`src/hooks/useBoardActions.js`](../../src/hooks/useBoardActions.js)
- [`src/hooks/useCloudSnapshotActions.js`](../../src/hooks/useCloudSnapshotActions.js)
- [`src/hooks/useDailyDocumentationActions.js`](../../src/hooks/useDailyDocumentationActions.js)
- [`src/hooks/useFirstThenActions.js`](../../src/hooks/useFirstThenActions.js)
- [`src/hooks/useLegacyStudentViewMigration.js`](../../src/hooks/useLegacyStudentViewMigration.js)
- [`src/hooks/useLocalStorage.js`](../../src/hooks/useLocalStorage.js)
- [`src/hooks/useModeDateActions.js`](../../src/hooks/useModeDateActions.js)
- [`src/hooks/useProfileActions.js`](../../src/hooks/useProfileActions.js)
- [`src/hooks/useProgressGoalActions.js`](../../src/hooks/useProgressGoalActions.js)
- [`src/hooks/usePresentationSuspended.js`](../../src/hooks/usePresentationSuspended.js)
- [`src/hooks/useReadAloudEffect.js`](../../src/hooks/useReadAloudEffect.js)
- [`src/hooks/useScheduleActivityActions.js`](../../src/hooks/useScheduleActivityActions.js)
- [`src/hooks/useScheduleCopyActions.js`](../../src/hooks/useScheduleCopyActions.js)
- [`src/hooks/useStaffExportActions.js`](../../src/hooks/useStaffExportActions.js)
- [`src/hooks/useStaffSettingsActions.js`](../../src/hooks/useStaffSettingsActions.js)
- [`src/hooks/useSupabaseSessionEffect.js`](../../src/hooks/useSupabaseSessionEffect.js)
- [`src/hooks/useSupportPlanActions.js`](../../src/hooks/useSupportPlanActions.js)
- [`src/hooks/useTemplateActions.js`](../../src/hooks/useTemplateActions.js)
- [`src/hooks/useThemeEffect.js`](../../src/hooks/useThemeEffect.js)
- [`src/hooks/useVisualLibraryActions.js`](../../src/hooks/useVisualLibraryActions.js)
- [`src/hooks/useWorkspaceDirtyState.js`](../../src/hooks/useWorkspaceDirtyState.js)
- [`src/hooks/useDwellHighlight.js`](../../src/hooks/useDwellHighlight.js)

### `src/services`

- [`src/services/imageProvider.js`](../../src/services/imageProvider.js)
- [`src/services/supabaseWorkspace.js`](../../src/services/supabaseWorkspace.js)
- [`src/services/taskGenerator.js`](../../src/services/taskGenerator.js)

### `src/styles`

- [`src/styles/legacy-access.css`](../../src/styles/legacy-access.css)
- [`src/styles/legacy-workflow.css`](../../src/styles/legacy-workflow.css)
- [`src/styles/member-experience.css`](../../src/styles/member-experience.css)
- [`src/styles/play-worlds.css`](../../src/styles/play-worlds.css)
- [`src/styles/workspace.css`](../../src/styles/workspace.css)

### `src/utils`

- [`src/utils/memberActionFocus.js`](../../src/utils/memberActionFocus.js)
- [`src/utils/aacMessage.js`](../../src/utils/aacMessage.js)
- [`src/utils/activityHelpers.js`](../../src/utils/activityHelpers.js)
- [`src/utils/activityReadiness.js`](../../src/utils/activityReadiness.js)
- [`src/utils/assignmentPlanning.js`](../../src/utils/assignmentPlanning.js)
- [`src/utils/backupFieldIntegrity.js`](../../src/utils/backupFieldIntegrity.js)
- [`src/utils/backupReviewSummary.js`](../../src/utils/backupReviewSummary.js)
- [`src/utils/bedCheckQueues.js`](../../src/utils/bedCheckQueues.js)
- [`src/utils/bedCheckReports.js`](../../src/utils/bedCheckReports.js)
- [`src/utils/bedCheckRoster.js`](../../src/utils/bedCheckRoster.js)
- [`src/utils/bedCheckValidation.js`](../../src/utils/bedCheckValidation.js)
- [`src/utils/careObservations.js`](../../src/utils/careObservations.js)
- [`src/utils/carePlanRegister.js`](../../src/utils/carePlanRegister.js)
- [`src/utils/careReviewEvents.js`](../../src/utils/careReviewEvents.js)
- [`src/utils/careSchedule.js`](../../src/utils/careSchedule.js)
- [`src/utils/choiceWheel.js`](../../src/utils/choiceWheel.js)
- [`src/utils/cloudErrorHelpers.js`](../../src/utils/cloudErrorHelpers.js)
- [`src/utils/communicationHistory.js`](../../src/utils/communicationHistory.js)
- [`src/utils/communityParticipation.js`](../../src/utils/communityParticipation.js)
- [`src/utils/conditionalFormAnswers.js`](../../src/utils/conditionalFormAnswers.js)
- [`src/utils/conditionalFormSchema.js`](../../src/utils/conditionalFormSchema.js)
- [`src/utils/conditionalFormSubmissions.js`](../../src/utils/conditionalFormSubmissions.js)
- [`src/utils/conditionalForms.js`](../../src/utils/conditionalForms.js)
- [`src/utils/dataHealth.js`](../../src/utils/dataHealth.js)
- [`src/utils/dateCopyHelpers.js`](../../src/utils/dateCopyHelpers.js)
- [`src/utils/dailyDocumentation.js`](../../src/utils/dailyDocumentation.js)
- [`src/utils/datedReview.js`](../../src/utils/datedReview.js)
- [`src/utils/decisionPreferences.js`](../../src/utils/decisionPreferences.js)
- [`src/utils/deploymentMode.js`](../../src/utils/deploymentMode.js)
- [`src/utils/descriptiveReport.js`](../../src/utils/descriptiveReport.js)
- [`src/utils/documentationHelpers.js`](../../src/utils/documentationHelpers.js)
- [`src/utils/documentationReplacement.js`](../../src/utils/documentationReplacement.js)
- [`src/utils/exportHelpers.js`](../../src/utils/exportHelpers.js)
- [`src/utils/extraPlayWorlds.js`](../../src/utils/extraPlayWorlds.js)
- [`src/utils/fileHelpers.js`](../../src/utils/fileHelpers.js)
- [`src/utils/formObservationContext.js`](../../src/utils/formObservationContext.js)
- [`src/utils/formWorkspace.js`](../../src/utils/formWorkspace.js)
- [`src/utils/formatters.js`](../../src/utils/formatters.js)
- [`src/utils/handoffReplacement.js`](../../src/utils/handoffReplacement.js)
- [`src/utils/handoffReport.js`](../../src/utils/handoffReport.js)
- [`src/utils/handoffReview.js`](../../src/utils/handoffReview.js)
- [`src/utils/historicalReplacement.js`](../../src/utils/historicalReplacement.js)
- [`src/utils/importHelpers.js`](../../src/utils/importHelpers.js)
- [`src/utils/measurement.js`](../../src/utils/measurement.js)
- [`src/utils/memberDailyFocus.js`](../../src/utils/memberDailyFocus.js)
- [`src/utils/memberExperience.js`](../../src/utils/memberExperience.js)
- [`src/utils/memberGoalsView.js`](../../src/utils/memberGoalsView.js)
- [`src/utils/memberIllustration.js`](../../src/utils/memberIllustration.js)
- [`src/utils/memberNavigationLayout.js`](../../src/utils/memberNavigationLayout.js)
- [`src/utils/memberPlayLab.js`](../../src/utils/memberPlayLab.js)
- [`src/utils/memberPractice.js`](../../src/utils/memberPractice.js)
- [`src/utils/snackPractice.js`](../../src/utils/snackPractice.js)
- [`src/utils/practicePlans.js`](../../src/utils/practicePlans.js)
- [`src/utils/memberPresentation.js`](../../src/utils/memberPresentation.js)
- [`src/utils/memberReadingPreferences.js`](../../src/utils/memberReadingPreferences.js)
- [`src/utils/memberScene.js`](../../src/utils/memberScene.js)
- [`src/utils/memberSpeech.js`](../../src/utils/memberSpeech.js)
- [`src/utils/memberStepView.js`](../../src/utils/memberStepView.js)
- [`src/utils/normalizationReadiness.js`](../../src/utils/normalizationReadiness.js)
- [`src/utils/normalizedExport.js`](../../src/utils/normalizedExport.js)
- [`src/utils/playScene.js`](../../src/utils/playScene.js)
- [`src/utils/profileProjection.js`](../../src/utils/profileProjection.js)
- [`src/utils/presentationVisibility.js`](../../src/utils/presentationVisibility.js)
- [`src/utils/progressDashboard.js`](../../src/utils/progressDashboard.js)
- [`src/utils/readAloudHelpers.js`](../../src/utils/readAloudHelpers.js)
- [`src/utils/redactedBackupReview.js`](../../src/utils/redactedBackupReview.js)
- [`src/utils/registerServiceWorker.js`](../../src/utils/registerServiceWorker.js)
- [`src/utils/releaseReadiness.js`](../../src/utils/releaseReadiness.js)
- [`src/utils/residentialReporting.js`](../../src/utils/residentialReporting.js)
- [`src/utils/reviewSessionContext.js`](../../src/utils/reviewSessionContext.js)
- [`src/utils/scheduleDateHelpers.js`](../../src/utils/scheduleDateHelpers.js)
- [`src/utils/sitewideArt.js`](../../src/utils/sitewideArt.js)
- [`src/utils/speechRecognition.js`](../../src/utils/speechRecognition.js)
- [`src/utils/staffExportHelpers.js`](../../src/utils/staffExportHelpers.js)
- [`src/utils/studentActionHelpers.js`](../../src/utils/studentActionHelpers.js)
- [`src/utils/supportPatterns.js`](../../src/utils/supportPatterns.js)
- [`src/utils/supportRecommendations.js`](../../src/utils/supportRecommendations.js)
- [`src/utils/taskRecovery.js`](../../src/utils/taskRecovery.js)
- [`src/utils/templateHelpers.js`](../../src/utils/templateHelpers.js)
- [`src/utils/tracking.js`](../../src/utils/tracking.js)
- [`src/utils/trackingHistory.js`](../../src/utils/trackingHistory.js)
- [`src/utils/training.js`](../../src/utils/training.js)
- [`src/utils/trainingAssignments.js`](../../src/utils/trainingAssignments.js)
- [`src/utils/unitBedChecks.js`](../../src/utils/unitBedChecks.js)
- [`src/utils/visualCoverage.js`](../../src/utils/visualCoverage.js)
- [`src/utils/visualPreferences.js`](../../src/utils/visualPreferences.js)
- [`src/utils/voluntarySupport.js`](../../src/utils/voluntarySupport.js)
- [`src/utils/workspaceAdmission.js`](../../src/utils/workspaceAdmission.js)
- [`src/utils/workspacePayloadHelpers.js`](../../src/utils/workspacePayloadHelpers.js)
- [`src/utils/workspaceReview.js`](../../src/utils/workspaceReview.js)
- [`src/utils/supportChoiceEvent.js`](../../src/utils/supportChoiceEvent.js)
- [`src/utils/timerState.js`](../../src/utils/timerState.js)
- [`src/utils/memberAccessPreferences.js`](../../src/utils/memberAccessPreferences.js)
- [`src/utils/dwellSelection.js`](../../src/utils/dwellSelection.js)
- [`src/utils/laundryPlay.js`](../../src/utils/laundryPlay.js)
- [`src/utils/outingPlay.js`](../../src/utils/outingPlay.js)
- [`src/utils/messageRehearsal.js`](../../src/utils/messageRehearsal.js)
- [`src/utils/lunchPlay.js`](../../src/utils/lunchPlay.js)

### `test`

- [`test/idd-member-phase-one.test.js`](../../test/idd-member-phase-one.test.js)
- [`test/backup-field-fidelity.test.js`](../../test/backup-field-fidelity.test.js)
- [`test/backup-field-policy.test.js`](../../test/backup-field-policy.test.js)
- [`test/backup-import-review.test.js`](../../test/backup-import-review.test.js)
- [`test/backup-legacy-compatibility.test.js`](../../test/backup-legacy-compatibility.test.js)
- [`test/bed-check-carry-forward.test.js`](../../test/bed-check-carry-forward.test.js)
- [`test/bed-check-history.test.js`](../../test/bed-check-history.test.js)
- [`test/bed-check-loa-return.test.js`](../../test/bed-check-loa-return.test.js)
- [`test/bed-check-progression.test.js`](../../test/bed-check-progression.test.js)
- [`test/bed-check-queue-expiry.test.js`](../../test/bed-check-queue-expiry.test.js)
- [`test/bed-check-recorded-history.test.js`](../../test/bed-check-recorded-history.test.js)
- [`test/bed-check-recording-queues.test.js`](../../test/bed-check-recording-queues.test.js)
- [`test/bed-check-recording-view.test.js`](../../test/bed-check-recording-view.test.js)
- [`test/bed-check-roster-preview.test.js`](../../test/bed-check-roster-preview.test.js)
- [`test/bed-check-shared-roster.test.js`](../../test/bed-check-shared-roster.test.js)
- [`test/care-review-events.test.js`](../../test/care-review-events.test.js)
- [`test/care-schedule-revisions.test.js`](../../test/care-schedule-revisions.test.js)
- [`test/display-preference.test.js`](../../test/display-preference.test.js)
- [`test/daily-documentation.test.js`](../../test/daily-documentation.test.js)
- [`test/documentation-audit.test.js`](../../test/documentation-audit.test.js)
- [`test/draft-protection.test.js`](../../test/draft-protection.test.js)
- [`test/form-submission-provenance.test.js`](../../test/form-submission-provenance.test.js)
- [`test/idd-backup-review-summary.test.js`](../../test/idd-backup-review-summary.test.js)
- [`test/idd-care-plan-register.test.js`](../../test/idd-care-plan-register.test.js)
- [`test/idd-community-context.test.js`](../../test/idd-community-context.test.js)
- [`test/idd-community-participation.test.js`](../../test/idd-community-participation.test.js)
- [`test/idd-decision-vocabulary.test.js`](../../test/idd-decision-vocabulary.test.js)
- [`test/idd-descriptive-handoff.test.js`](../../test/idd-descriptive-handoff.test.js)
- [`test/idd-descriptive-health-scopes.test.js`](../../test/idd-descriptive-health-scopes.test.js)
- [`test/idd-extra-play-worlds.test.js`](../../test/idd-extra-play-worlds.test.js)
- [`test/idd-form-plan-context.test.js`](../../test/idd-form-plan-context.test.js)
- [`test/idd-handoff-replacement.test.js`](../../test/idd-handoff-replacement.test.js)
- [`test/idd-handoff-review.test.js`](../../test/idd-handoff-review.test.js)
- [`test/idd-health-plan-reference.test.js`](../../test/idd-health-plan-reference.test.js)
- [`test/idd-historical-handoff-review.test.js`](../../test/idd-historical-handoff-review.test.js)
- [`test/idd-historical-replacement.test.js`](../../test/idd-historical-replacement.test.js)
- [`test/idd-member-daily-focus.test.js`](../../test/idd-member-daily-focus.test.js)
- [`test/idd-member-experience.test.js`](../../test/idd-member-experience.test.js)
- [`test/idd-member-goals-view.test.js`](../../test/idd-member-goals-view.test.js)
- [`test/idd-member-illustration.test.js`](../../test/idd-member-illustration.test.js)
- [`test/idd-member-navigation-layout.test.js`](../../test/idd-member-navigation-layout.test.js)
- [`test/idd-member-play-lab.test.js`](../../test/idd-member-play-lab.test.js)
- [`test/idd-member-practice.test.js`](../../test/idd-member-practice.test.js)
- [`test/idd-member-reading-preferences.test.js`](../../test/idd-member-reading-preferences.test.js)
- [`test/idd-member-scene.test.js`](../../test/idd-member-scene.test.js)
- [`test/idd-member-step-preferences.test.js`](../../test/idd-member-step-preferences.test.js)
- [`test/idd-member-step-view.test.js`](../../test/idd-member-step-view.test.js)
- [`test/idd-snack-practice.test.js`](../../test/idd-snack-practice.test.js)
- [`test/idd-observation-drafts.test.js`](../../test/idd-observation-drafts.test.js)
- [`test/idd-play-scenes.test.js`](../../test/idd-play-scenes.test.js)
- [`test/idd-presentation-projection.test.js`](../../test/idd-presentation-projection.test.js)
- [`test/idd-published-observation-category.test.js`](../../test/idd-published-observation-category.test.js)
- [`test/idd-redacted-backup-review.test.js`](../../test/idd-redacted-backup-review.test.js)
- [`test/idd-sitewide-illustrations.test.js`](../../test/idd-sitewide-illustrations.test.js)
- [`test/idd-task-assistance.test.js`](../../test/idd-task-assistance.test.js)
- [`test/idd-task-recovery.test.js`](../../test/idd-task-recovery.test.js)
- [`test/idd-tracking-replacement.test.js`](../../test/idd-tracking-replacement.test.js)
- [`test/idd-voluntary-support.test.js`](../../test/idd-voluntary-support.test.js)
- [`test/imported-form-schema.test.js`](../../test/imported-form-schema.test.js)
- [`test/measurement-receipt.test.js`](../../test/measurement-receipt.test.js)
- [`test/populated-review.test.js`](../../test/populated-review.test.js)
- [`test/published-form-integrity.test.js`](../../test/published-form-integrity.test.js)
- [`test/quantitative-care-amendment.test.js`](../../test/quantitative-care-amendment.test.js)
- [`test/reconciliation-queue.test.js`](../../test/reconciliation-queue.test.js)
- [`test/residential-navigation.test.js`](../../test/residential-navigation.test.js)
- [`test/residential-projections.test.js`](../../test/residential-projections.test.js)
- [`test/schedule-cancellation.test.js`](../../test/schedule-cancellation.test.js)
- [`test/speech-recognition.test.js`](../../test/speech-recognition.test.js)
- [`test/timestamped-measurements.test.js`](../../test/timestamped-measurements.test.js)
- [`test/unit-bed-checks.test.js`](../../test/unit-bed-checks.test.js)
- [`test/weekly-progress-format.test.js`](../../test/weekly-progress-format.test.js)
- [`test/practice-plans.test.js`](../../test/practice-plans.test.js)
- [`test/presentation-visibility.test.js`](../../test/presentation-visibility.test.js)
- [`test/zoned-care-schedule.test.js`](../../test/zoned-care-schedule.test.js)
- [`test/support-choice-event.test.js`](../../test/support-choice-event.test.js)
- [`test/member-speech.test.js`](../../test/member-speech.test.js)
- [`test/timer-state.test.js`](../../test/timer-state.test.js)
- [`test/member-access-preferences.test.js`](../../test/member-access-preferences.test.js)
- [`test/dwell-selection.test.js`](../../test/dwell-selection.test.js)
- [`test/idd-laundry-play.test.js`](../../test/idd-laundry-play.test.js)
- [`test/idd-outing-play.test.js`](../../test/idd-outing-play.test.js)
- [`test/idd-message-rehearsal.test.js`](../../test/idd-message-rehearsal.test.js)
- [`test/idd-lunch-play.test.js`](../../test/idd-lunch-play.test.js)

### `tests`

- [`tests/assignment-planning.test.js`](../../tests/assignment-planning.test.js)
- [`tests/care-backup.test.js`](../../tests/care-backup.test.js)
- [`tests/care-intake-reporting.test.js`](../../tests/care-intake-reporting.test.js)
- [`tests/care-observations.test.js`](../../tests/care-observations.test.js)
- [`tests/care-schedule.test.js`](../../tests/care-schedule.test.js)
- [`tests/catalog.test.js`](../../tests/catalog.test.js)
- [`tests/choice-wheel.test.js`](../../tests/choice-wheel.test.js)
- [`tests/conditional-backup.test.js`](../../tests/conditional-backup.test.js)
- [`tests/conditional-forms.test.js`](../../tests/conditional-forms.test.js)
- [`tests/dated-review.test.js`](../../tests/dated-review.test.js)
- [`tests/deployment.test.js`](../../tests/deployment.test.js)
- [`tests/designer-draft.test.js`](../../tests/designer-draft.test.js)
- [`tests/form-workspace.test.js`](../../tests/form-workspace.test.js)
- [`tests/presentation-scenarios.test.js`](../../tests/presentation-scenarios.test.js)
- [`tests/residential-integration.test.js`](../../tests/residential-integration.test.js)
- [`tests/residential-reporting.test.js`](../../tests/residential-reporting.test.js)
- [`tests/service-worker.test.js`](../../tests/service-worker.test.js)
- [`tests/tracking-backup.test.js`](../../tests/tracking-backup.test.js)
- [`tests/tracking.test.js`](../../tests/tracking.test.js)
- [`tests/training-assignments.test.js`](../../tests/training-assignments.test.js)
- [`tests/training-renewal.test.js`](../../tests/training-renewal.test.js)
- [`tests/training.test.js`](../../tests/training.test.js)
- [`tests/workspace-admission.test.js`](../../tests/workspace-admission.test.js)
- [`tests/workspace-navigation.test.js`](../../tests/workspace-navigation.test.js)
- [`tests/workspace-review.test.js`](../../tests/workspace-review.test.js)
