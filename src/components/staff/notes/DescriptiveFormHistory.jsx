import {useState} from "react";
import {planCategories} from "../../../utils/carePlanRegister.js";
import {formObservationSources,filterDescriptiveForms,descriptiveSourceCounts} from "../../../utils/formObservationContext.js";
import {SubmittedForm} from "./SubmittedForm.jsx";
/** Filter only the descriptive listing in the selected event period/recording cutoff. Totals are unchanged. */
export default function DescriptiveFormHistory({rows,published,planRevisions}){
 const [kind,setKind]=useState("all"),[source,setSource]=useState("all");
 const scoped=filterDescriptiveForms(rows,{kind}),visible=filterDescriptiveForms(scoped,{source});
 const counts=descriptiveSourceCounts(scoped);
 return <section className="af-snapshot-descriptive" aria-label="Descriptive form observations">
  <h4>Descriptive form observations ({rows.length})</h4>
  <p className="field-help">Separate original form snapshots, not additional care counts or clinical totals. Filters apply only to this listing. Counts describe submitted forms, not confirmed events.</p>
  <div className="af-adaptive-fields">
   <label>Descriptive category <select className="af-descriptive-kind" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All categories</option>{/* Retain the declared scope order. */}{Object.entries(planCategories).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
   <label>Descriptive information source <select className="af-descriptive-source" value={source} onChange={e=>setSource(e.target.value)}><option value="all">All sources</option>{/* Exact provenance choices; no source grouping or inference. */}{Object.entries(formObservationSources).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
  </div>
  <ul className="af-descriptive-source-counts">{/* Count within category, before source filter. */}{Object.entries(formObservationSources).map(([key,label])=><li key={key}>{label}: {counts[key]} submitted forms</li>)}</ul>
  <p role="status" className="af-descriptive-visible-count">Showing {visible.length} of {rows.length} descriptive forms</p>
  {visible.length?visible.map(row=><SubmittedForm key={row.id} submission={row} published={published} planRevisions={planRevisions}/>):<p>No descriptive forms match these filters.</p>}
 </section>;
}
