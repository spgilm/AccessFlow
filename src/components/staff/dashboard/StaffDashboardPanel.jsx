/**
 * Staff dashboard landing panel.
 */
import {deploymentMode} from "../../../utils/deploymentMode.js";
import {reviewCounts} from "../../../utils/workspaceReview.js";
export default function StaffDashboardPanel({
  selectedProfile,
  activities,
  dailyNote,
  documentationDate,
  scheduleDate,
  upcomingAssignmentCount,
  supportEvents,
  weeklyProgressSummary,
  hasUnsavedCloudChanges,
  syncMetadata,
  onOpenStudentMode,
  onGoToTab,
}) {
  const isDemo=deploymentMode==="demo";
  const review=reviewCounts(selectedProfile,activities,dailyNote);

  return (
    <section className="staff-tab-screen dashboard-screen" aria-labelledby="staff-dashboard-heading">
      <div className="focus-header compact-focus-header">
        <p className="eyebrow">Dashboard</p>
        <h2 id="staff-dashboard-heading">Overview</h2>
        <p>{selectedProfile?.name ?? "No profile selected"}</p>
      </div>

      {selectedProfile?<section className="af-task-section" aria-labelledby="af-work-review"><h3 id="af-work-review">Review work</h3><p className="field-help">Review selected dates before handoff. A started record is not an approved or complete record.</p><div className="af-review-list">
        {isDemo?<button type="button" onClick={()=>onGoToTab("assignments")}><span><strong>Staff assignments</strong><small>{upcomingAssignmentCount} current or upcoming plans · selected member</small></span><span aria-hidden="true">›</span></button>:null}
        <button type="button" onClick={()=>onGoToTab("schedule")}><span><strong>Schedule</strong><small>{scheduleDate} · {review.remainingActivities} of {review.totalActivities} activities remaining</small></span><span aria-hidden="true">›</span></button>
        <button type="button" onClick={()=>onGoToTab("notes")}><span><strong>Daily note</strong><small>{documentationDate} · {review.noteState}</small></span><span aria-hidden="true">›</span></button>
        <button type="button" onClick={()=>onGoToTab("forms")}><span><strong>Unfinished forms</strong><small>{review.formDrafts} response drafts{review.designerDraft?" · 1 designer draft":""} · all dates</small></span><span aria-hidden="true">›</span></button>
        </div></section>:null}
      <div className="dashboard-card-grid">
        <article className="dashboard-card">
          <span>Schedule</span>
          <strong>{activities.filter((activity) => activity.completed).length}/{activities.length}</strong>
          <small>activities complete</small>
        </article>

        <article className="dashboard-card">
          <span>Weekly goals</span>
          <strong>{weeklyProgressSummary.goalSummaries.filter((goal) => goal.isMet).length}/{weeklyProgressSummary.goalSummaries.length}</strong>
          <small>targets met</small>
        </article>

        <article className="dashboard-card">
          <span>Support events</span>
          <strong>{supportEvents.length}</strong>
          <small>total logged</small>
        </article>

        <article className={`dashboard-card ${!isDemo && hasUnsavedCloudChanges ? "needs-attention" : ""}`}>
          <span>Data storage</span>
          <strong>{isDemo?"Local demo":hasUnsavedCloudChanges?"Unsaved":"Saved"}</strong>
          <small>{isDemo?"Browser only — no cloud":syncMetadata?.lastSavedAt ? `Last save ${new Date(syncMetadata.lastSavedAt).toLocaleString()}` : "No cloud save yet"}</small>
        </article>
      </div>

      <div className="dashboard-action-grid">
        <button type="button" className="primary-wide-button" onClick={onOpenStudentMode}>
          Open member mode
        </button>
        <button type="button" className="secondary-button" onClick={() => onGoToTab("schedule")}>
          Edit schedule
        </button>
        <button type="button" className="secondary-button" onClick={() => onGoToTab("notes")}>
          Review notes
        </button>
        <button type="button" className="secondary-button" onClick={()=>onGoToTab("care")}>Residential care</button>
        <button type="button" className="secondary-button" onClick={()=>onGoToTab("forms")}>Forms & tracking</button>
        <button type="button" className="secondary-button" onClick={()=>onGoToTab("faq")}>Help & FAQ</button>
      </div>


    </section>
  );
}
