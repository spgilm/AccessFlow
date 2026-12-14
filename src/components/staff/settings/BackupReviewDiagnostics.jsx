/** Read-only backup category drill-down. Local selection cannot alter restore eligibility. */
import {useState} from "react";
import {backupDiagnosticGroups} from "../../../utils/backupReviewSummary.js";
/** Inspect one category without changing global restore admission or exposing source payloads. */
export default function BackupReviewDiagnostics({preview}){
 const groups=backupDiagnosticGroups(preview);
 const [selected,setSelected]=useState("");
 const active=groups.find(row=>row.category===selected);
 const visible=active?[active]:groups;
 const issueCount=visible.reduce((sum,row)=>sum+row.issueCount,0);
 const noticeCount=visible.reduce((sum,row)=>sum+row.compatibility.length,0);
 if(!groups.length)return null;
 return <section className="af-backup-diagnostics" aria-label="Inspect backup diagnostics by category">
  <h4>Inspect backup diagnostics by category</h4>
  <label>Historical record category <select className="af-backup-category" value={active?selected:""} onChange={e=>setSelected(e.target.value)}>
   <option value="">All categories</option>
   {/* Preserve the first-seen diagnostic order; grouping never changes restore eligibility. */}
   {groups.map(row=><option key={row.category} value={row.category}>{row.category}</option>)}
  </select></label>
  <p className="af-backup-category-status" role="status">{issueCount} blocking diagnostics · {noticeCount} compatibility notices in {active?"selected category":"all categories"}. Global restore eligibility is unchanged by filtering.</p>
  {active?.replacement?<p className="af-backup-category-counts">{active.category}: {active.replacement.retained} retained, {active.replacement.omitted} omitted, {active.replacement.added} new{active.replacement.changed!==undefined?", "+active.replacement.changed+" editable changes":", "+(active.replacement.conflicts??0)+" conflicts"}.</p>:null}
  {issueCount?<ul className="af-backup-category-issues">{visible.flatMap(row=>row.issues).map((issue,i)=><li key={i}><strong>{issue.member} — {issue.category} ({issue.count})</strong><span>{issue.reason}</span></li>)}</ul>:<p>No blocking diagnostics in this selection.</p>}
  {active&&noticeCount?<ul className="af-backup-category-notices">{active.compatibility.map((item,i)=><li key={i}><strong>{item.member} — {item.category}</strong><span>{item.reason}</span></li>)}</ul>:null}
 </section>;
}
