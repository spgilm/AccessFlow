/** Dated staff reports and review route. Read-only projections arrive from App;
 * review and export callbacks preserve the existing selected-member/date context.
 * The handoff form shortcut changes the parent's route, never submitted records.
 */
import HandoffReportPanel from "./HandoffReportPanel.jsx";
import WeeklyProgressPanel from "./WeeklyProgressPanel.jsx";
import CaregiverHandoffPanel from "./CaregiverHandoffPanel.jsx";
import AboutMeExportPanel from "./AboutMeExportPanel.jsx";
import CommunicationHistoryPanel from "./CommunicationHistoryPanel.jsx";
import ActivitySupportPatternPanel from "./ActivitySupportPatternPanel.jsx";
import ActivityReadinessReviewPanel from "./ActivityReadinessReviewPanel.jsx";
import TryAgainLaterQueuePanel from "./TryAgainLaterQueuePanel.jsx";
import GoalSupportRecommendationsPanel from "./GoalSupportRecommendationsPanel.jsx";
import ToolGroup from "../../shared/ToolGroup.jsx";

export default function StaffReportsScreen({documentationDate,onDocumentationDateChange,selectedProfileId,selectedProfile,reviewContext,onSaveHandoffReview,handoffReport,onDownloadHandoffReport,weeklyProgressSummary,weeklyProgressReport,onDownloadWeeklyReport,onDownloadWeeklyDailyCsv,onDownloadWeeklySupportCsv,onOpenNotes,lifeSkillsSettings,aboutMeProfile,supportEvents,activities,supportObservations,progressGoals,onOpenForms}){
 return (
 <section className="staff-tab-screen" aria-labelledby="staff-reports-heading">
    <div className="focus-header compact-focus-header">
      <p className="eyebrow">Reports</p>
      <h2 id="staff-reports-heading" tabIndex={-1}>Patterns and handoffs</h2>
      <p>Review weekly progress, support patterns, readiness, communication history, and handoff summaries.</p>
      <div className="row-actions"><button type="button" className="secondary-button" onClick={onOpenNotes}>Edit daily note for selected date</button>
      <button type="button" className="secondary-button" onClick={()=>{const heading=document.getElementById("weekly-progress-heading"); if(heading){heading.closest("details")?.setAttribute("open",""); heading.focus();}}}>Go to weekly progress</button></div>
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
        onOpenForms={onOpenForms}
        onSaveReview={onSaveHandoffReview}
        handoffReport={handoffReport}
        onDownloadHandoffReport={onDownloadHandoffReport}
      />

      <WeeklyProgressPanel
        summary={weeklyProgressSummary}
        report={weeklyProgressReport}
        onDownloadWeeklyReport={onDownloadWeeklyReport}
        onDownloadWeeklyDailyCsv={onDownloadWeeklyDailyCsv}
        onDownloadWeeklySupportCsv={onDownloadWeeklySupportCsv}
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
      description="All saved history and current activity context; not filtered by the handoff date"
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
 );
}
