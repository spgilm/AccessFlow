/**
 * Staff dashboard landing panel.
 */
import {deploymentMode} from "../../../utils/deploymentMode.js";
export default function StaffDashboardPanel({
  selectedProfile,
  activities,
  dailyNote,
  supportEvents,
  weeklyProgressSummary,
  hasUnsavedCloudChanges,
  syncMetadata,
  onOpenStudentMode,
  onGoToTab,
}) {
  const isDemo=deploymentMode==="demo";
  const incompleteDailyNote =
    !dailyNote?.observation?.trim() &&
    !dailyNote?.supportStrategies?.trim() &&
    !dailyNote?.nextSteps?.trim();

  return (
    <section className="staff-tab-screen dashboard-screen" aria-labelledby="staff-dashboard-heading">
      <div className="focus-header compact-focus-header">
        <p className="eyebrow">Dashboard</p>
        <h2 id="staff-dashboard-heading">Today at a glance</h2>
        <p>{selectedProfile?.name ?? "No profile selected"}</p>
      </div>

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

      {incompleteDailyNote ? (
        <p className="form-error">Daily note appears incomplete.</p>
      ) : null}
    </section>
  );
}
