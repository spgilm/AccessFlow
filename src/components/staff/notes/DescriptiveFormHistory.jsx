/** Read-only descriptive submission listing. Local filters retain exact plan revision identity and do not change aggregate counts or original source records. */
import {useState} from "react";
import {planCategories,matchesCarePlanLink} from "../../../utils/carePlanRegister.js";
import {formObservationSources,filterDescriptiveForms,descriptiveSourceCounts,descriptivePlanOptions} from "../../../utils/formObservationContext.js";
import {SubmittedForm} from "./SubmittedForm.jsx";
/** Filter only the descriptive listing in the selected event period/recording cutoff. Totals are unchanged. */
export default function DescriptiveFormHistory({rows,published,planRevisions,printing=false}){
 const [kind,setKind]=useState("all"),[source,setSource]=useState("all"),[plan,setPlan]=useState("all");
 const options=descriptivePlanOptions(rows);
 // Preserve a selected historical key even when a changed cutoff removes its records.
 const selected=options.find(item=>item.key===plan);
 const planLabel=plan==="all"?"All revisions":plan==="unlinked"?"No linked revision":selected?selected.link.reference+" · revision "+selected.link.revision+" · plan "+selected.link.planId+" · revision ID "+selected.link.id:"Selected revision outside this period/cutoff";
 const scoped=filterDescriptiveForms(rows,{kind,plan}),visible=filterDescriptiveForms(scoped,{source});
 const counts=descriptiveSourceCounts(scoped);
 return <section className="af-snapshot-descriptive" aria-label="Descriptive form observations" hidden={!rows.length&&kind==="all"&&source==="all"&&plan==="all"}>
  <h4>Descriptive form observations ({rows.length})</h4>
  <p className="field-help">Separate original form snapshots, not additional care counts or clinical totals. Filters apply only to this listing. Counts describe submitted forms, not confirmed events.</p>
  {printing?<p className="af-descriptive-print-filters">Descriptive filters: {kind==="all"?"All categories":planCategories[kind]} · {source==="all"?"All sources":formObservationSources[source]} · {planLabel}</p>:<div className="af-adaptive-fields">
   <label>Descriptive category <select className="af-descriptive-kind" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All categories</option>{/* Retain the declared scope order. */}{Object.entries(planCategories).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
   <label>Descriptive information source <select className="af-descriptive-source" value={source} onChange={e=>setSource(e.target.value)}><option value="all">All sources</option>{/* Exact provenance choices; no source grouping or inference. */}{Object.entries(formObservationSources).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
   <label>Exact linked plan revision <select className="af-descriptive-plan" value={plan} onChange={e=>setPlan(e.target.value)}><option value="all">All revisions</option><option value="unlinked">No linked revision</option>{plan!=="all"&&plan!=="unlinked"&&!selected?<option value={plan}>Selected revision outside this period/cutoff</option>:null}{/* Include exact snapshots, including retired and orphaned references. */}{options.map(({key,link})=><option key={key} value={key}>{link.reference} · revision {link.revision} · plan {link.planId} · revision ID {link.id}{planRevisions.some(row=>matchesCarePlanLink(row,link))?"":" · unavailable or conflicting"}</option>)}</select></label>
  </div>}
  <ul className="af-descriptive-source-counts">{/* Count within category and revision, before source filter. */}{Object.entries(formObservationSources).map(([key,label])=><li key={key}>{label}: {counts[key]} submitted forms</li>)}</ul>
  <p role="status" className="af-descriptive-visible-count">Showing {visible.length} of {rows.length} descriptive forms</p>
  {/* Keep screen disclosures mounted during print; the static print copy cannot change their open state. */}
  <div className="af-descriptive-screen-records" hidden={printing}>{visible.length?visible.map(row=><SubmittedForm key={row.id} submission={row} published={published} planRevisions={planRevisions}/>):<p>No descriptive forms match these filters.</p>}</div>
  {printing?<div className="af-descriptive-print-records">{visible.length?visible.map(row=><SubmittedForm key={row.id} submission={row} published={published} planRevisions={planRevisions} expandedForPrint/>):<p>No descriptive forms match these filters.</p>}</div>:null}
 </section>;
}
