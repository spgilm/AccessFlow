/** Backup preview and explicit confirmation controls. Parent owns candidate and authorization; cancellation returns focus to native file chooser. */
import { useLayoutEffect, useRef, useState } from "react";
import {flushSync} from "react-dom";
import {redactedBackupReviewText} from "../../../utils/redactedBackupReview.js";
import {downloadTextFile} from "../../../utils/exportHelpers.js";
import {backupReviewSummary,canRestoreBackup} from "../../../utils/backupReviewSummary.js";
import BackupReviewDiagnostics from "./BackupReviewDiagnostics.jsx";

export default function DataManagementPanel({
  exportStatus,
  importStatus,
  onExportBackup,
  onImportBackup,
  importPreview,onCancelImport,onConfirmImport,
}) {
  const fileInputRef = useRef(null);
  const [pendingFileName, setPendingFileName] = useState("");
  // Acknowledgement belongs to one preview token; changing files cannot reuse consent.
  const [acknowledgedReview,setAcknowledgedReview]=useState(null);
  const omitted=importPreview?.replacement?.omitted??0;
  const historical=importPreview?.historicalReplacement;
  const daily=historical?.editableDailyNotes;
  const {omitted:allOmitted,changedDaily:edited}=backupReviewSummary(importPreview);
  const acknowledged=allOmitted+edited===0||acknowledgedReview===importPreview?.reviewId;
  const previewHeading=useRef(null),hadPreview=useRef(false);
  const hasPreview=Boolean(importPreview);

  /** Open native disclosure ancestors to make focus target reachable. */
  function openReviewAncestors(target){
    for(let parent=target?.parentElement;parent;parent=parent.parentElement){
      if(parent.tagName==="DETAILS"&&!parent.open)parent.open=true;
    }
  }
  // Restore focus during the DOM commit; repeat after layout only if focus was lost to the body.
  useLayoutEffect(()=>{
    let frame;
    if(hasPreview&&!hadPreview.current){
      openReviewAncestors(previewHeading.current);
      previewHeading.current?.focus();
    }
    if(!hasPreview&&hadPreview.current){
      fileInputRef.current?.focus({preventScroll:true});
      frame=requestAnimationFrame(()=>{if(document.activeElement===document.body)fileInputRef.current?.focus({preventScroll:true});});
    }
    hadPreview.current=hasPreview;
    return ()=>{if(frame!==undefined)cancelAnimationFrame(frame);};
  },[hasPreview]);

  /** Cancel without restoring; return focus after review disappears. */
  function cancelReview(){
    // Explicit user action keeps the native import selector as the return target.
    flushSync(()=>onCancelImport());

    /** Restore focus to connected native file input. */
    function restoreNativeChooser(){
      const input=fileInputRef.current??document.querySelector(".data-management-panel input[type=file]");
      if(!input?.isConnected)return;
      // A native disclosure may still have layout rectangles while its descendants cannot receive focus.
      openReviewAncestors(input);
      input.focus({preventScroll:true});
    }
    restoreNativeChooser();
    // Only retry a lost focus, not another deliberately selected control.
    requestAnimationFrame(()=>{if(document.activeElement===document.body)restoreNativeChooser();});
  }

  /** Export redacted diagnostic review rather than source backup. */
  function downloadReview(){
    downloadTextFile("accessflow-redacted-integrity-review.json",redactedBackupReviewText(importPreview),"application/json");
  }

/** Pass selected file to parent's preview flow. */

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      setPendingFileName("");
      return;
    }

    setPendingFileName(file.name);
    onImportBackup(file);
    event.target.value = "";
  }

  return (
    <section className="panel data-management-panel" aria-labelledby="data-management-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Data</p>
          <h2 id="data-management-heading">Backup / restore</h2>
        </div>
      </div>

      <p className="field-help">
        Export a JSON backup before major edits or before testing new versions. Import restores
        profiles, schedules, templates, and documentation stored in this browser. A selected backup is reviewed before replacing current data.
      </p>

      <div className="data-actions-grid">
        <button type="button" className="secondary-button" onClick={onExportBackup}>
          Export JSON backup
        </button>

        <label className="file-input-button">
          Import JSON backup
          <input
            ref={fileInputRef}
            type="file"
            tabIndex={0}
            aria-label="Import JSON backup"
            accept="application/json,.json"
            onChange={handleFileChange}
          />
        </label>
      </div>

      {pendingFileName ? (
        <p className="data-file-name">Selected file: {pendingFileName}</p>
      ) : null}

      {importPreview?<section className="af-import-preview" aria-label="Backup import review">
        <h3 ref={previewHeading} tabIndex={-1}>Review backup before restoring</h3>
        <p>{importPreview.fileName} · {importPreview.profiles} members · {importPreview.templates} activity templates.</p>
        {importPreview.excluded?<><p role="alert"><strong>Restore blocked:</strong> {importPreview.excluded} historical record exclusions, field changes or conflicts detected. Current workspace and source backup are unchanged.</p>
          <p>Keep the original backup and review the rejected or changed records before choosing a corrected file. No partial restore is performed.</p>
        </>:<p>No exclusions detected in the checked historical record collections. Source fields checked for changes. Restoring replaces the current workspace, not merges it. Export current data first if needed.</p>}
        <BackupReviewDiagnostics key={importPreview.reviewId} preview={importPreview}/>
        <button type="button" className="secondary-button af-download-integrity-review" onClick={downloadReview}>Download redacted integrity review</button>
        <p className="field-help">Exports counts and fixed category labels for all categories, including stale or blocked reviews. No member names, filenames, record text, identifiers or free-text reasons. Not a restorable backup.</p>
        {importPreview.replacement&&(importPreview.replacement.retained||importPreview.replacement.omitted||importPreview.replacement.added||importPreview.replacement.conflicts)?<section className="af-handoff-replacement" aria-label="Saved handoff review replacement consequences">
          <h4>Saved handoff review replacement consequences</h4>
          <p>{importPreview.replacement.retained} exact retained · {omitted} omitted · {importPreview.replacement.added} incoming new · {importPreview.replacement.conflicts} conflicts.</p>
          {omitted?<><p role="alert">Replacing this workspace would remove {omitted} saved handoff reviews across {importPreview.replacement.omittedMembers} current members from this browser workspace. Export current data first. No merge is performed.</p>
          </>:null}
        </section>:null}
        {historical?.collections?.length?<section className="af-historical-replacement" aria-label="Residential historical replacement consequences">
          <h4>Residential historical replacement consequences</h4>
          <p>{historical.retained} compatible retained · {historical.omitted} omitted · {historical.added} incoming new · {historical.conflicts} conflicts.</p>
          <ul>{/* Show counts per collection, not original report content or private answers. */}{historical.collections.map(c=><li key={c.category}>{c.category}: {c.retained} retained, {c.omitted} omitted, {c.added} new, {c.conflicts} conflicts.</li>)}</ul>
          {historical.omitted?<p role="alert">Replacement would remove historical records from {historical.omittedMembers} current members. Night charts and their entries, and counters and their adjustments, are counted separately. Compatible retained counts may include a valid timer stop or counter continuation. No merge is performed.</p>:null}
        </section>:null}
        {daily&&(daily.retained||daily.omitted||daily.changed||daily.added)?<section className="af-daily-replacement" aria-label="Editable daily note replacement consequences"><h4>Editable daily note replacement consequences</h4><p>{daily.retained} unchanged · {daily.omitted} omitted · {daily.changed} changed · {daily.added} incoming new.</p><p>Daily notes remain editable. Replacing a changed date entry replaces its current text; it is not an immutable-record conflict.</p></section>:null}
        {allOmitted||edited?<label className="checkbox-row"><input className="af-handoff-omission-ack" type="checkbox" checked={acknowledged} disabled={importPreview.excluded>0||importPreview.stale} onChange={e=>setAcknowledgedReview(e.target.checked?importPreview.reviewId:null)}/> I understand that {allOmitted} omitted saved records will not be retained and {edited} editable daily notes will be replaced. Export current data first.</label>:null}
        {importPreview.compatibility?.length?<details className="af-import-compatibility"><summary>Compatible legacy representations ({importPreview.compatibility.length})</summary><p>These specific differences do not change saved observations, answers, or correction history.</p><ul>{importPreview.compatibility.map((item,i)=><li key={i}><strong>{item.member} — {item.category}</strong><span>{item.reason}</span></li>)}</ul></details>:null}
        {importPreview.stale?<p role="alert">Current workspace changed since this review. Select the backup again.</p>:null}
        <div className="row-actions"><button type="button" className="secondary-button" onKeyDown={event=>{if(event.key==="Enter"&&!event.repeat){event.preventDefault();cancelReview();}}} onClick={event=>{event.preventDefault();cancelReview();}}>Cancel restore</button><button type="button" className="secondary-button" disabled={!canRestoreBackup(importPreview,acknowledged)} onClick={()=>onConfirmImport(acknowledged)}>Replace current workspace</button></div>
      </section>:null}

      {exportStatus ? (
        <p className="copy-status" role="status">
          {exportStatus}
        </p>
      ) : null}

      {importStatus ? (
        <p className="copy-status" role="status">
          {importStatus}
        </p>
      ) : null}
    </section>
  );
}
