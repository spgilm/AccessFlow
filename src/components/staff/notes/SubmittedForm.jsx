/** Read-only retained historical submission display. */
import {normalizeReviewSessionContext} from "../../../utils/reviewSessionContext.js";
import {publishedSchemaStatus} from "../../../utils/conditionalForms.js";
import {retainedFormAnswers} from "../../../utils/descriptiveReport.js";
import {planCategories,matchesCarePlanLink} from "../../../utils/carePlanRegister.js";
import {formObservationSources} from "../../../utils/formObservationContext.js";
// Render retained schema, recorded timestamp, original answer units and client-attribution disclaimer.
export function SubmittedForm({submission:s,published,planRevisions=[],expandedForPrint=false}){
 const status=publishedSchemaStatus(s.template,published);
 const heading=<>{s.template?.title} (v{s.templateVersion}) — {new Date(s.recordedAt).toLocaleString()}</>;
 const content=<>

  <p className="af-form-history-schema">{status==="published"?"Matches the retained published version.":status==="historical"?"Historical schema retained; matching publication unavailable.":"Schema conflicts with the retained published version. Review the original backup."} Submitted answers are read-only.</p>
  {normalizeReviewSessionContext(s.sessionContext)?<p className="af-form-submission-provenance">{s.sessionContext.role} account {s.sessionContext.userId} · client-recorded session context; not server-verified</p>:null}
  {s.template.observationCategory?<p>Published category: {planCategories[s.template.observationCategory]} (v{s.templateVersion})</p>:null}
  {s.observation?<div className="af-form-retained-context">
   <p>{planCategories[s.observation.kind]} · {formObservationSources[s.observation.source]} · Occurred {new Date(s.observation.occurredAt).toLocaleString()} · Recorded {new Date(s.recordedAt).toLocaleString()}</p>
   {s.observation.planReference?<p>Original external reference: {s.observation.planReference}</p>:null}
   {s.observation.planLink?<p>Linked reference: {s.observation.planLink.reference} · revision {s.observation.planLink.revision} · plan {s.observation.planLink.planId} · revision ID {s.observation.planLink.id} · client-entered review{planRevisions.some(row=>matchesCarePlanLink(row,s.observation.planLink))?"":" · Original linked revision unavailable or conflicting"}</p>:null}
  </div>:null}
  {/* Project applicable saved answers in schema order, resolving choice labels and units. */}
  <dl>{retainedFormAnswers(s).map(answer=><div key={answer.id}><dt>{answer.label}</dt><dd>{answer.value}</dd></div>)}</dl>
 </>;
 // Print a static semantic article so collapsed disclosures cannot omit original answers.
 return expandedForPrint?<article className="af-printed-form" data-submission-id={s.id}><h5>{heading}</h5>{content}</article>:<details className="af-submitted-form" data-submission-id={s.id}><summary>{heading}</summary>{content}</details>;
}
