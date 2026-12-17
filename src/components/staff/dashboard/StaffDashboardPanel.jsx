/**
 * Staff dashboard landing panel.
 */
import {deploymentMode} from "../../../utils/deploymentMode.js";
import {reviewCounts} from "../../../utils/workspaceReview.js";
import {quickActionOptions} from "../../../data/workspaceNavigation.js";
import MemberIllustration from "../../student/MemberIllustration.jsx";
import {staffRouteArt} from "../../../utils/sitewideArt.js";
export default function StaffDashboardPanel({
  selectedProfile,
  activities,
  dailyNote,
  documentationDate,
  scheduleDate,
  upcomingAssignmentCount,
  quickActions,
  onChangeQuickActions,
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
        <button type="button" onClick={()=>onGoToTab("reports")}><span><strong>Weekly progress &amp; handoff</strong><small>{documentationDate} · {weeklyProgressSummary.recordedDays}/{weeklyProgressSummary.includedDateKeys.length} saved schedule days</small></span><span aria-hidden="true">›</span></button>
        </div></section>:null}
      <div className="dashboard-card-grid">
        <article className="dashboard-card">
          <MemberIllustration name="calendar"/><span>Schedule</span>
          <strong>{activities.filter((activity) => activity.completed).length}/{activities.length}</strong>
          <small>activities complete</small>
        </article>

        <article className="dashboard-card">
          <MemberIllustration name="goal"/><span>Weekly goals</span>
          <strong>{weeklyProgressSummary.goalSummaries.filter((goal) => goal.isMet).length}/{weeklyProgressSummary.goalSummaries.length}</strong>
          <small>targets met through {weeklyProgressSummary.throughDate} · {weeklyProgressSummary.goalSummaries.filter(goal=>goal.percent===null).length} with no linked days recorded</small>
        </article>

        <article className="dashboard-card">
          <MemberIllustration name="help"/><span>Support events</span>
          <strong>{supportEvents.length}</strong>
          <small>total logged</small>
        </article>

        <article className={`dashboard-card ${!isDemo && hasUnsavedCloudChanges ? "needs-attention" : ""}`}>
          <MemberIllustration name="memory"/><span>Data storage</span>
          <strong>{isDemo?"Local demo":hasUnsavedCloudChanges?"Unsaved":"Saved"}</strong>
          <small>{isDemo?"Browser only — no cloud":syncMetadata?.lastSavedAt ? `Last save ${new Date(syncMetadata.lastSavedAt).toLocaleString()}` : "No cloud save yet"}</small>
        </article>
      </div>

      <section className="af-task-section" aria-label="Quick actions">
        <h3>Quick actions</h3>
        <div className="dashboard-action-grid">
          {quickActions.map(id=><button key={id} type="button" className="secondary-button" onClick={()=>onGoToTab(id)}><MemberIllustration name={staffRouteArt(id)}/><span>{quickActionOptions.find(([key])=>key===id)?.[1]}</span></button>)}
          <button type="button" className="primary-wide-button" onClick={onOpenStudentMode}>Open member mode</button>
        </div>
        {onChangeQuickActions?<details><summary>Customize quick actions</summary><p>Pin up to four tools for the current fictional role preview.</p><div className="af-adaptive-fields">{quickActionOptions.map(([id,label])=><label className="checkbox-row" key={id}><input type="checkbox" checked={quickActions.includes(id)} disabled={!quickActions.includes(id)&&quickActions.length>=4} onChange={e=>onChangeQuickActions(e.target.checked?[...quickActions,id]:quickActions.filter(key=>key!==id))}/><span>{label}</span></label>)}</div></details>:null}
      </section>


    </section>
  );
}
