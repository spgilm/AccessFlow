import {planCategories,eligibleCarePlans,carePlanLink} from "../../../utils/carePlanRegister.js";
import {fixedFormCategory,formObservationSources,validateFormObservation} from "../../../utils/formObservationContext.js";
export const emptyObservationContext=()=>({enabled:false,kind:"",source:"",when:"",reference:"",planId:""});
/** Build explicit context at actual submission time; never infer source or replace stale links. */
export function buildObservationContext(template,entry,revisions,recordedAt){
 if(!entry.enabled)return undefined;
 const kind=fixedFormCategory(template)??entry.kind;
 const occurredAt=entry.when?new Date(entry.when).getTime():recordedAt;
 const plan=entry.planId?eligibleCarePlans(revisions,kind,occurredAt,recordedAt).find(r=>r.id===entry.planId):null;
 if(entry.planId&&!plan)throw Error("Plan revision is no longer eligible; clear the link or choose another");
 return validateFormObservation(template,{kind,source:entry.source,occurredAt,planReference:entry.reference,...(plan?{planLink:carePlanLink(plan)}:{})},recordedAt);
}
/** Controlled metadata editor; no saving occurs here. */
export default function FormObservationContext({template,entry,onChange,revisions}){
 const fixed=fixedFormCategory(template),kind=fixed??entry.kind,now=Date.now();
 const eligible=eligibleCarePlans(revisions,kind,entry.when?new Date(entry.when).getTime():now,now);
 const stale=Boolean(entry.planId&&!eligible.some(r=>r.id===entry.planId));
 const set=patch=>onChange({...entry,...patch});
 return <details className="af-form-observation-context">
  <summary>Descriptive care observation context (optional)</summary>
  <p className="field-help">Fictional reporting only. Context applies to this submission, not the saved question schema. It is not saved with unfinished answers.</p>
  <label className="checkbox-row"><input className="af-form-context-enabled" type="checkbox" checked={entry.enabled} onChange={e=>set({enabled:e.target.checked})}/> Include descriptive observation context</label>
  {entry.enabled?<div className="af-adaptive-fields">
   {fixed?<p>Observation category: {planCategories[fixed]}</p>:<label>Observation category <select className="af-form-context-kind" value={entry.kind} onChange={e=>set({kind:e.target.value,planId:""})}><option value="">Choose category</option>{/* Render supported descriptive scopes. */}{Object.entries(planCategories).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>}
   <label>Information source <select className="af-form-context-source" value={entry.source} onChange={e=>set({source:e.target.value})}><option value="">Choose how you know</option>{/* No source is assumed from a staff session. */}{Object.entries(formObservationSources).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
   <label>When did it happen? (defaults to now) <input className="af-form-context-time" type="datetime-local" value={entry.when} onChange={e=>set({when:e.target.value})}/></label>
   <label>Original external plan reference (optional) <input className="af-form-context-reference" maxLength={200} value={entry.reference} onChange={e=>set({reference:e.target.value})}/></label>
   <label>Reviewed plan revision (optional) <select className="af-form-context-plan" value={entry.planId} onChange={e=>set({planId:e.target.value})}><option value="">No linked revision</option>{stale?<option value={entry.planId}>Selected revision unavailable</option>:null}{/* Keep exact revision IDs, never match by label. */}{eligible.map(row=><option key={row.id} value={row.id}>{row.reference} · revision {row.revision}</option>)}</select></label>
   <p className="field-help">{stale?"Clear the unavailable link or choose another.":"Review attribution is client-entered, not verified clinical approval. The reference does not provide clinical instructions."}</p>
   {eligible.find(r=>r.id===entry.planId)?.reviewDueAt<now?<p role="status">Review due date has passed; confirm the external reference with the care team.</p>:null}
  </div>:null}
 </details>;
}
