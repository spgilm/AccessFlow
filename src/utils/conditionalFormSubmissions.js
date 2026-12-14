/** Explicit submission snapshots and import review. No persistence or server verification. */
import {normalizeReviewSessionContext} from "./reviewSessionContext.js";
import {validateTemplate,validId,own,schemaFingerprint,schemaKey,publishedSchemaStatus} from "./conditionalFormSchema.js";
import {validateAnswers} from "./conditionalFormAnswers.js";
import {validateFormObservation} from "./formObservationContext.js";
const validTime = n => Number.isSafeInteger(n) && n>=0 && n<=8640000000000000;
// Validate schema, answers and recording metadata; clone the schema and normalize optional attribution.
/** Validate schema, applicable answers and metadata, clone the exact schema and attach optional normalized provenance. Throw on invalid input; no persistence. */
export function createSubmission(template,rawAnswers,{id,recordedAt,sessionContext,observation}) {
  validateTemplate(template);
  if(!validId(id)||!validTime(recordedAt)) throw Error("Invalid submission metadata");
  const result=validateAnswers(template,rawAnswers);
  if(!result.valid)throw Error("Complete all applicable required fields");
  const context=normalizeReviewSessionContext(sessionContext);
  const observationContext=validateFormObservation(template,observation,recordedAt);
  return {id,recordedAt,templateId:template.id,templateVersion:template.version,template:JSON.parse(JSON.stringify(template)),answers:result.answers,...(context?{sessionContext:context}:{}),...(observationContext?{observation:observationContext}:{})};
}
// Preserve exact historical schemas; recompute quantities from original units.
// Built-in identities cannot be impersonated. Published custom versions must
// match; conflicting orphan historical versions have no authoritative winner.
// Return accepted snapshots and indexed rejection reasons without changing the source.
/** Return normalized snapshots and indexed diagnostic reasons. Revalidate original measurements, reserve built-in identities, reject ambiguous historical schemas and duplicate submission IDs; preserve source order. */
export function inspectSubmissions(items,published=[]) {
  const candidates=[],historical=new Map(),ambiguous=new Set(),issues=[];
  // Collect diagnostics by original source index, without answer values.
  const reject=(index,reason)=>issues.push({index,reason});
  // First pass validates every source row and identifies ambiguous historical versions.
  for(const [index,item] of (Array.isArray(items)?items:[]).entries()) {
    try {
      if(!item||item.templateId!==item.template?.id||item.templateVersion!==item.template?.version){reject(index,"Submission identity does not match embedded schema");continue;}
      const status=publishedSchemaStatus(item.template,published);
      if(status==="conflict"){reject(index,"Schema conflicts with retained published version or reserved built-in identity");continue;}
      // Rebuild raw quantities from original units and values before validating.
      const raw=Object.fromEntries(Object.entries(item.answers??{}).map(([key,value])=>[key,value&&typeof value==="object"&&own(value,"originalUnit")?{value:value.originalValue,unit:value.originalUnit}:value]));
      const submission=createSubmission(item.template,raw,item),key=schemaKey(item.template);
      if(status==="historical"){
        const fingerprint=schemaFingerprint(item.template);
        if(historical.has(key)&&historical.get(key)!==fingerprint)ambiguous.add(key);
        historical.set(key,fingerprint);
      }
      candidates.push({index,submission});
    } catch {reject(index,"Invalid schema, answers or submission metadata");}
  }
  const seen=new Set(),submissions=[];
  // Second pass retains source order and rejects ambiguous versions and duplicate IDs.
  for(const {index,submission:s} of candidates){
    if(ambiguous.has(schemaKey(s.template))){reject(index,"Conflicting historical schemas share one version");continue;}
    if(seen.has(s.id)){reject(index,"Duplicate submission identifier");continue;}
    seen.add(s.id);submissions.push(s);
  }
  // Sort new diagnostics by source position.
  return {submissions,issues:issues.sort((a,b)=>a.index-b.index)};
}
// Return accepted snapshots only; inspection provides rejection reasons.
/** Return accepted historical snapshots only; callers requiring review should use inspectSubmissions. */
export function normalizeSubmissions(items,published=[]){return inspectSubmissions(items,published).submissions;}
