/** Schema validation and structural identity. No storage or source mutation. */
import {createMeasurement} from "./measurement.js";
import {conditionalFormTemplates} from "../data/conditionalFormTemplates.js";
import {planCategories} from "./carePlanRegister.js";
// Branches belong to choice options. Unique IDs and a bounded recursive walk
// prevent ambiguous answers and excessive nesting in imported templates.
const types = new Set(["choice","text","number","count","duration","quantity"]);
export const own = (obj,key) => Object.hasOwn(obj ?? {},key);
export const validId = id => typeof id==="string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id) && !["__proto__","constructor","prototype"].includes(id);
// Validate all declared questions and return the original template or throw.
/** Validate a schema before use. Accept optional blank labels for authoring only; shared identity set, depth 20, count 500 and option bounds apply. Return the original template or throw; never mutate. */
export function validateTemplate(template, {allowBlankLabels=false}={}) {
  if (!validId(template?.id) || !Number.isSafeInteger(template.version) || template.version<1 ||
      typeof template.title!=="string" || (!allowBlankLabels && !template.title.trim()) || !Array.isArray(template.questions)) throw Error("Invalid form template");
  // Optional category is immutable schema metadata, not an inferred finding or a source default.
  if(template.observationCategory!==undefined&&(!Object.hasOwn(planCategories,template.observationCategory)||conditionalFormTemplates.some(t=>t.id===template.id)))throw Error("Invalid configurable observation category");
  const ids=new Set(); let count=0;
  // Recursively validate all branches using one shared ID set and bounded depth/count.
  function walk(questions,depth) {
    if (!Array.isArray(questions) || depth>20) throw Error("Invalid or excessively deep branch");
    // Visit questions in declared order and reject duplicate identities.
    for(const q of questions) {
      if (!validId(q?.id)||ids.has(q.id)||!types.has(q.type)||typeof q.label!=="string"||(!allowBlankLabels&&!q.label.trim())||++count>500) throw Error("Invalid or duplicate question");
      ids.add(q.id);
      if (q.type==="choice") {
        if(!Array.isArray(q.options)||!q.options.length||q.options.length>100) throw Error("Choice needs options");
        const values=new Set();
        // Validate each option and descend into its own branch.
        for(const o of q.options) {
          if(!validId(o?.value)||values.has(o.value)||typeof o.label!=="string"||(!allowBlankLabels&&!o.label.trim())) throw Error("Invalid or duplicate option");
          values.add(o.value);
          if(o.questions!==undefined) walk(o.questions,depth+1);
        }
      } else if(q.type==="quantity") {
        if(!Array.isArray(q.units)||!q.units.length||new Set(q.units).size!==q.units.length) throw Error("Quantity needs distinct units");
        // Map allowed units to dimensions and reject mismatches.
        const dimensions=q.units.map(unit=>createMeasurement(0,unit).dimension);
        if(dimensions.some(d=>d!==dimensions[0])) throw Error("Quantity units must share a dimension");
      }
      if(q.min!==undefined&&!Number.isFinite(q.min)) throw Error("Invalid minimum");
      if(q.max!==undefined&&!Number.isFinite(q.max)) throw Error("Invalid maximum");
      if(q.min!==undefined&&q.max!==undefined&&q.min>q.max) throw Error("Invalid bounds");
    }
  }
  // Start traversal at the root.
  walk(template.questions,0); return template;
}
// Structural equality ignores property insertion order but preserves every
// question, option, constraint and array order. It is not a signature.
// Recursively rebuild JSON values; preserve arrays while sorting object keys.
function stableSchema(value){
 // Visit each array item in original order.
 if(Array.isArray(value))return value.map(stableSchema);
 // Sort a new key list and recursively canonicalize object values.
 if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stableSchema(value[k])]));
 return value;
}
// Return structural JSON equality representation, not a signature.
export const schemaFingerprint=template=>JSON.stringify(stableSchema(template));
export const schemaKey=template=>template.id+":"+template.version;
// Resolve exact publication, reserved identity conflict or orphan historical schema.
/** Resolve exact published identity, built-in conflict or an orphan historical version. Fingerprints compare structural JSON, not a signature. */
export function publishedSchemaStatus(template,published=[]){
 // Check built-in identities before custom versions.
 const reserved=conditionalFormTemplates.some(t=>t.id===template?.id);
 // Search built-ins and permitted custom versions without overriding reserved IDs.
 const match=[...conditionalFormTemplates,...published.filter(t=>!conditionalFormTemplates.some(b=>b.id===t.id))].find(t=>t.id===template?.id&&t.version===template?.version);
 return match?(schemaFingerprint(match)===schemaFingerprint(template)?"published":"conflict"):reserved?"conflict":"historical";
}
