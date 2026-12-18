/**
 * Staff handoff report panel.
 */
import {useState,useRef} from "react";
import {captureHandoffReview,handoffReviewMatches,reviewedHandoffText} from "../../../utils/handoffReview.js";
import {unfinishedDraftSummary} from "../../../utils/workspaceReview.js";
import {buildSafeFilename,downloadTextFile} from "../../../utils/exportHelpers.js";
import {createId} from "../../../utils/formatters.js";
import PrintTextReport from "../../shared/PrintTextReport.jsx";
import HandoffReviewHistory from "./HandoffReviewHistory.jsx";
/** Review a local exact report copy; do not write sign-off or modify source records. */
export default function HandoffReportPanel({ handoffReport, onDownloadHandoffReport,profile,date,reviewContext,onOpenForms,onSaveReview }) {
  const [reviewer,setReviewer]=useState(""),[review,setReview]=useState(null),[message,setMessage]=useState("");
  const preview=useRef(null),reviewField=useRef(null);
  const current={profileId:profile?.id,date,report:handoffReport,sessionContext:reviewContext};
  const matches=handoffReviewMatches(review,current);
  const saved=Boolean(review&&(profile?.handoffReviews??[]).some(row=>row.id===review.id));
  const drafts=unfinishedDraftSummary(profile?.formWorkspace);
  /** Capture the actual review time only on explicit activation. */
  function recordReview(){
    try{setReview({id:createId("handoff-review"),...captureHandoffReview({...current,reviewer,recordedAt:Date.now()})});setMessage("Local review copy prepared. Source records are unchanged.");}
    catch(error){setMessage(error.message);}
  }
  /** Explicitly retain an exact current local review; no automatic persistence. */
  function saveReview(){
    if(!matches||saved)return;
    try{onSaveReview(review);setMessage("Historical review saved. Source records are unchanged.");}
    catch(error){setMessage(error.message);}
  }
  /** Download the exact reviewed snapshot only while its context still matches. */
  function downloadReview(){
    if(!matches)return;
    downloadTextFile(buildSafeFilename(date+"-"+(profile?.name??"profile")+"-reviewed-handoff")+".txt",reviewedHandoffText(review),"text/plain");
  }
  return (
    <section className="panel handoff-report-panel" aria-labelledby="handoff-report-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Handoff</p>
          <h2 id="handoff-report-heading">Team handoff report</h2>
          <p className="field-help">Selected date: {date}</p>
          <p className="field-help">
            Review or download a fictional staff handoff. Descriptive details retain original source and recording cutoff. Do not share real identifying information.
          </p>
        </div>
        <div className="row-actions">
          <button type="button" className="secondary-button" onClick={()=>{if(preview.current){preview.current.open=true;preview.current.querySelector("summary")?.focus();}}}>Read handoff report</button>
          <button type="button" className="secondary-button" onClick={()=>reviewField.current?.focus()}>Go to reviewer</button>
          <PrintTextReport text={handoffReport} label="Print handoff"/>
          <button type="button" className="secondary-button" onClick={onDownloadHandoffReport}>Download handoff</button>
        </div>
      </div>

      <section className="af-handoff-review" aria-label="Unfinished documentation and local handoff review">
        <h3>Review before handoff</h3>
        <p>{drafts.total} unfinished response drafts (all dates) · {drafts.contextOnly} context-only drafts · {drafts.withAnswers} with answers.</p>
        <p className="field-help">Drafts are not submitted observations. No draft count establishes completion or adequacy.</p>
        <button type="button" className="secondary-button" onClick={onOpenForms}>Review unfinished forms</button>
        <label>Reviewer attribution <input ref={reviewField} className="af-handoff-reviewer" maxLength={80} value={reviewer} onChange={e=>{setReviewer(e.target.value);setReview(null);setMessage("");}}/></label>
        <p className="field-help">Record a local review of this exact report text. This is not clinical approval or authenticated sign-off. Preparing a local copy does not save it. Explicitly save to historical reviews or download to retain a copy.</p>
        <div className="row-actions">
          <button type="button" className="secondary-button" disabled={!profile||!reviewer.trim()} onClick={recordReview}>Prepare attributed review copy</button>
          <button type="button" className="secondary-button" disabled={!matches} onClick={downloadReview}>Download reviewed copy</button>
          <button type="button" className="secondary-button" disabled={!matches||saved} onClick={saveReview}>Save historical review</button>
          <button type="button" className="secondary-button" disabled={!review} onClick={()=>{setReview(null);setMessage("Local review cleared.");}}>Clear local review</button>
        </div>
        {review?<p className="af-handoff-review-status" role="status">{matches?"Review copy: "+review.reviewer+" · "+new Date(review.recordedAt).toLocaleString():"Report or member/date changed. Prepare a new review copy."}</p>:null}
        {message?<p role="status">{message}</p>:null}
      </section>
      <HandoffReviewHistory profile={profile} date={date}/>
      <details ref={preview} className="weekly-report-details" open>
        <summary>Handoff report</summary>
        <pre>{handoffReport}</pre>
      </details>
    </section>
  );
}
