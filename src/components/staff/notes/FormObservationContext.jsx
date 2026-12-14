/** Controlled optional observation metadata for a specific form version. Preserve exact plan link, occurrence time and provenance; parent owns draft persistence. */
import {planCategories,eligibleCarePlans,carePlanLink,matchesCarePlanLink} from "../../../utils/carePlanRegister.js";
import {fixedFormCategory,formObservationSources,emptyObservationContext} from "../../../utils/formObservationContext.js";
/** Controlled metadata editor; no saving occurs here. */
export default function FormObservationContext({template,entry,onChange,revisions}){
 const fixed=fixedFormCategory(template),kind=fixed??entry.kind,now=Date.now();
 const eligible=eligibleCarePlans(revisions,kind,entry.occurredAt??now,now);
 const stale=Boolean(entry.planId&&!eligible.some(r=>matchesCarePlanLink(r,entry.planLink)));
 // Merge one explicit field edit; the parent persists the exact-version draft.
 const set=patch=>onChange({...entry,...patch});
 // Keep the exact selected revision and occurrence instant; no label-based retargeting.
 const choices=eligible.filter(r=>r.id!==entry.planId||matchesCarePlanLink(r,entry.planLink));
 return <details className="af-form-observation-context">
  <summary>Descriptive care observation context (optional)</summary>
  <p className="field-help">Fictional reporting only. Context applies to this submission, not the saved question schema. Context is saved with unfinished answers for this exact form version.</p>
  <label className="checkbox-row"><input className="af-form-context-enabled" type="checkbox" checked={entry.enabled} onChange={e=>e.target.checked?set({enabled:true}):onChange(emptyObservationContext())}/> Include descriptive observation context</label>
  {entry.enabled?<div className="af-adaptive-fields">
   {fixed?<p className="af-form-context-fixed">Observation category: {planCategories[fixed]} (fixed for this version)</p>:<label>Observation category <select className="af-form-context-kind" value={entry.kind} onChange={e=>set({kind:e.target.value,planId:"",planLink:undefined})}><option value="">Choose category</option>{/* Render supported descriptive scopes. */}{Object.entries(planCategories).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>}
   <label>Information source <select className="af-form-context-source" value={entry.source} onChange={e=>set({source:e.target.value})}><option value="">Choose how you know</option>{/* No source is assumed from a staff session. */}{Object.entries(formObservationSources).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
   <label>When did it happen? (defaults to now) <input className="af-form-context-time" type="datetime-local" value={entry.when} onChange={e=>set({when:e.target.value,occurredAt:e.target.value?new Date(e.target.value).getTime():undefined})}/></label>
   <label>Original external plan reference (optional) <input className="af-form-context-reference" maxLength={200} value={entry.reference} onChange={e=>set({reference:e.target.value})}/></label>
   <label>Reviewed plan revision (optional) <select className="af-form-context-plan" value={entry.planId} onChange={e=>{const row=choices.find(r=>r.id===e.target.value);if(!e.target.value||row)set({planId:e.target.value,planLink:row?carePlanLink(row):undefined});}}><option value="">No linked revision</option>{stale?<option value={entry.planId}>Selected revision unavailable</option>:null}{/* Keep exact revision IDs, never match by label. */}{choices.map(row=><option key={row.id} value={row.id}>{row.reference} · revision {row.revision}</option>)}</select></label>
   <button type="button" className="secondary-button" onClick={()=>onChange(emptyObservationContext())}>Clear observation context</button>
   <p className="field-help">{stale?"Clear the unavailable link or choose another.":"Review attribution is client-entered, not verified clinical approval. The reference does not provide clinical instructions."}</p>
   {eligible.find(r=>r.id===entry.planId)?.reviewDueAt<now?<p role="status">Review due date has passed; confirm the external reference with the care team.</p>:null}
  </div>:null}
 </details>;
}
