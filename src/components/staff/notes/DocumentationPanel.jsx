/** Dated note editing and generated summary presentation. Explicit changes belong to the selected documentation date; summary is not proof of independence. */
import {useRef} from "react";
import PrintTextReport from "../../shared/PrintTextReport.jsx";
import {buildSafeFilename,downloadTextFile} from "../../../utils/exportHelpers.js";

const promptLevels = [
  "Not recorded",
  "Independent",
  "Gesture prompt",
  "Visual prompt",
  "Verbal prompt",
  "Model prompt",
  "Partial physical prompt",
  "Full physical prompt",
  "Hand-over-hand",
];

const engagementOptions = [
  "Not recorded",
  "High engagement",
  "Moderate engagement",
  "Low engagement",
  "Refused activity",
  "Distressed / dysregulated",
  "Completed with breaks",
];

export default function DocumentationPanel({
  projection,
  documentationDate,
  copyStatus,
  onDocumentationDateChange,
  onUpdateDailyNote,
  onCopyDailyNote,
  onDownloadDailyNote,
  onDownloadActivityCsv,
  onDownloadDailyEvidenceCsv,
  onDownloadDailySupportCsv,
}) {
  const {stats,dailyNote,scheduleState,scheduleLabel,supportText,breakdown,text}=projection;
  const fields=useRef(null),exportHeading=useRef(null),dateField=useRef(null);

  function updateField(field, value) {
    onUpdateDailyNote({
      ...dailyNote,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  }

  return (
    <section className="panel documentation-panel" aria-labelledby="documentation-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Documentation</p>
          <h2 id="documentation-heading">Daily progress note</h2>
          <p className="field-help">Selected date: {documentationDate}</p>
        </div>
        <div className="row-actions">
          <button type="button" className="secondary-button" onClick={()=>fields.current?.focus()}>Go to note fields</button>
          <button type="button" className="secondary-button" onClick={()=>exportHeading.current?.focus()}>Go to copy &amp; downloads</button>
        </div>
      </div>

      <p className="af-documentation-evidence" data-schedule-state={scheduleState} role="status">{scheduleLabel}. Checklist marks do not establish independent performance.</p>
      <p className="field-help">{projection.noteProvenance}.</p>
      <div className="documentation-summary-grid">
        <label>
          Documentation date
          <input
            ref={dateField}
            type="date"
            value={documentationDate}
            onChange={(event) => {if(event.target.value)onDocumentationDateChange(event.target.value);}}
          />
        </label>

        <div className="documentation-stat-card">
          <span>Activities</span>
          <strong>
            {stats.completedActivities}/{stats.totalActivities}
          </strong>
          <small>{stats.totalActivities?stats.activityPercent+"% complete":"No recorded activities"}</small>
        </div>

        <div className="documentation-stat-card">
          <span>Steps</span>
          <strong>
            {stats.completedSteps}/{stats.totalSteps}
          </strong>
          <small>{stats.totalSteps?stats.stepPercent+"% complete":"No recorded steps"}</small>
        </div>
      </div>

      <details className="activity-breakdown-details">
        <summary>Activity completion breakdown</summary>
        <pre>{breakdown}</pre>
      </details>

      <details className="activity-breakdown-details">
        <summary>Support events for selected date ({projection.events.length})</summary>
        <pre>{supportText}</pre>
      </details>

      <div className="documentation-form-grid">
        <label>
          Prompt level used
          <select ref={fields}
            value={dailyNote.promptLevel}
            onChange={(event) => updateField("promptLevel", event.target.value)}
          >
            {promptLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>

        <label>
          Engagement / participation
          <select
            value={dailyNote.engagement}
            onChange={(event) => updateField("engagement", event.target.value)}
          >
            {engagementOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="full-width">
          Staff observation
          <textarea
            rows="3"
            value={dailyNote.observation}
            placeholder="What did staff observe during the schedule?"
            onChange={(event) => updateField("observation", event.target.value)}
          />
        </label>

        <label className="full-width">
          Support strategies used
          <textarea
            rows="3"
            value={dailyNote.supportStrategies}
            placeholder="Examples: visual cue, wait time, first/then language, sensory break, AAC support..."
            onChange={(event) => updateField("supportStrategies", event.target.value)}
          />
        </label>

        <label className="full-width">
          Next steps / follow-up
          <textarea
            rows="3"
            value={dailyNote.nextSteps}
            placeholder="What should staff try next time?"
            onChange={(event) => updateField("nextSteps", event.target.value)}
          />
        </label>
      </div>

      <div className="generated-note-block">
        <div className="editor-subheader">
          <div>
            <p className="eyebrow">Generated note</p>
            <h3 ref={exportHeading} tabIndex={-1}>Copy-ready summary</h3>
          </div>
          <div className="row-actions">
            <button type="button" className="secondary-button" onClick={()=>dateField.current?.focus()}>Back to documentation date</button>
            <PrintTextReport text={text} label="Print daily note"/>
            <button type="button" className="secondary-button" onClick={()=>downloadTextFile(buildSafeFilename(documentationDate+"-daily-note-provenance")+".csv",projection.noteProvenanceCsv,"text/csv")}>Download note provenance CSV</button>
            <button type="button" className="secondary-button" onClick={onCopyDailyNote}>
              Copy note
            </button>
            <button type="button" className="secondary-button" onClick={onDownloadDailyNote}>
              Download .txt
            </button>
            <button type="button" className="secondary-button" onClick={onDownloadActivityCsv}>
              Download .csv
            </button>
            <button type="button" className="secondary-button" onClick={onDownloadDailyEvidenceCsv}>
              Download date summary CSV
            </button>
            <button type="button" className="secondary-button" onClick={onDownloadDailySupportCsv}>Download dated support CSV</button>
          </div>
        </div>

        <p className="field-help">The activity CSV keeps one row per recorded activity. The date summary CSV includes the date, schedule evidence state, totals and support event count even without activity rows. The dated support CSV includes all selected-date support events and available UTC recording times.</p>
        {copyStatus ? (
          <p className="copy-status" role="status">
            {copyStatus}
          </p>
        ) : null}

        <textarea readOnly rows="14" value={text} aria-label="Generated daily progress note" />
      </div>
    </section>
  );
}
