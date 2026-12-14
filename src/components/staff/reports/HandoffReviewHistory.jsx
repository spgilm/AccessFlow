/** Read-only display of retained handoff reviews. Historical review identity and attribution are presented rather than rewriting source reports. */
import {useState} from "react";
import {historicalHandoffReviews,historicalHandoffText,normalizeHandoffReviews} from "../../../utils/handoffReview.js";
import {buildSafeFilename,downloadTextFile} from "../../../utils/exportHelpers.js";
import {recordedThrough} from "../../../utils/careSchedule.js";
/** Read saved reviews for the selected member/event day; cutoff is an explicit UTC calendar date. */
export default function HandoffReviewHistory({profile,date}){
 const [cutoff,setCutoff]=useState(()=>new Date().toISOString().slice(0,10));
 let asOf=null;
 try{asOf=recordedThrough(cutoff,"UTC");}catch{/* Incomplete cutoff must not expose records. */}
 const rows=historicalHandoffReviews(profile,date,asOf);
 const retained=normalizeHandoffReviews(profile);
 const invalid=profile?.handoffReviews!==undefined&&(!Array.isArray(profile.handoffReviews)||profile.handoffReviews.length!==retained.length);
 /** Download the original saved review, independent of the mutable current report. */
 function download(row){
  downloadTextFile(buildSafeFilename(row.date+"-"+row.id)+"-historical-handoff.txt",historicalHandoffText(row),"text/plain");
 }
 return <details className="af-handoff-history">
  <summary>Saved handoff reviews for {date} ({rows.length})</summary>
  <p className="field-help">Historical snapshots of fictional report text only. Not approval, completion or verified clinical sign-off.</p>
  {invalid?<p role="alert">Some retained review records failed identity or chronological validation. Review the original backup; excluded records are not shown.</p>:null}
  <label>Reviews saved through (UTC) <input className="af-handoff-history-cutoff" type="date" value={cutoff} onChange={e=>setCutoff(e.target.value)}/></label>
  <p role="status" className="af-handoff-history-count">{asOf===null?"Choose a valid UTC cutoff.":rows.length+" saved reviews through "+new Date(asOf).toISOString()}</p>
  {/* Reverse a copied projection to show newest saved records first; original history remains untouched. */}
  {rows.length?[...rows].reverse().map(row=><details key={row.id} className="af-handoff-history-row">
   <summary>{row.reviewer} · saved {new Date(row.recordedAt).toISOString()}</summary>
   <p>Review ID: {row.id} · prepared {new Date(row.reviewedAt).toISOString()}</p>
   <button type="button" className="secondary-button" onClick={()=>download(row)}>Download saved review</button>
   <pre>{historicalHandoffText(row)}</pre>
  </details>):<p>No saved handoff reviews match this date and cutoff.</p>}
 </details>;
}
