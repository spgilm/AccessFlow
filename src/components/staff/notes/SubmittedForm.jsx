/** Read-only retained historical submission display. */
import {normalizeReviewSessionContext} from "../../../utils/reviewSessionContext.js";
import {publishedSchemaStatus,visibleQuestions} from "../../../utils/conditionalForms.js";
import {units} from "../../../utils/measurement.js";
// Render retained schema, recorded timestamp, original answer units and client-attribution disclaimer.
export function SubmittedForm({submission:s,published}){
 const status=publishedSchemaStatus(s.template,published);
 return <details className="af-submitted-form" data-submission-id={s.id}><summary>{s.template?.title} (v{s.templateVersion}) — {new Date(s.recordedAt).toLocaleString()}</summary>
  <p className="af-form-history-schema">{status==="published"?"Matches the retained published version.":status==="historical"?"Historical schema retained; matching publication unavailable.":"Schema conflicts with the retained published version. Review the original backup."} Submitted answers are read-only.</p>
  {normalizeReviewSessionContext(s.sessionContext)?<p className="af-form-submission-provenance">{s.sessionContext.role} account {s.sessionContext.userId} · client-recorded session context; not server-verified</p>:null}
  {/* Project applicable saved answers in schema order, resolving choice labels and units. */}
  <dl>{visibleQuestions(s.template,s.answers).filter(({question:q})=>Object.hasOwn(s.answers,q.id)).map(({question:q})=>{
   const v=s.answers[q.id];
   const text=q.type==="quantity"?v.originalValue+" "+units[v.originalUnit].label:q.type==="choice"?q.options.find(o=>o.value===v)?.label:String(v);
   return <div key={q.id}><dt>{q.label}</dt><dd>{text}</dd></div>;
  })}</dl>
 </details>;
}
