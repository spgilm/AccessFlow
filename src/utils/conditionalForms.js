import { createMeasurement, numericValue } from "./measurement.js";
import {normalizeReviewSessionContext} from "./reviewSessionContext.js";
import {conditionalFormTemplates} from "../data/conditionalFormTemplates.js";

// Branches belong to choice options. Unique IDs and a bounded recursive walk
// prevent ambiguous answers and excessive nesting in imported templates.
const types = new Set(["choice","text","number","count","duration","quantity"]);
const own = (obj,key) => Object.hasOwn(obj ?? {},key);
const validId = id => typeof id==="string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id) && !["__proto__","constructor","prototype"].includes(id);
const validTime = n => Number.isSafeInteger(n) && n>=0 && n<=8640000000000000;
export function validateTemplate(template, {allowBlankLabels=false}={}) {
  if (!validId(template?.id) || !Number.isSafeInteger(template.version) || template.version<1 ||
      typeof template.title!=="string" || (!allowBlankLabels && !template.title.trim()) || !Array.isArray(template.questions)) throw Error("Invalid form template");
  const ids=new Set(); let count=0;
  function walk(questions,depth) {
    if (!Array.isArray(questions) || depth>20) throw Error("Invalid or excessively deep branch");
    for(const q of questions) {
      if (!validId(q?.id)||ids.has(q.id)||!types.has(q.type)||typeof q.label!=="string"||(!allowBlankLabels&&!q.label.trim())||++count>500) throw Error("Invalid or duplicate question");
      ids.add(q.id);
      if (q.type==="choice") {
        if(!Array.isArray(q.options)||!q.options.length||q.options.length>100) throw Error("Choice needs options");
        const values=new Set();
        for(const o of q.options) {
          if(!validId(o?.value)||values.has(o.value)||typeof o.label!=="string"||(!allowBlankLabels&&!o.label.trim())) throw Error("Invalid or duplicate option");
          values.add(o.value);
          if(o.questions!==undefined) walk(o.questions,depth+1);
        }
      } else if(q.type==="quantity") {
        if(!Array.isArray(q.units)||!q.units.length||new Set(q.units).size!==q.units.length) throw Error("Quantity needs distinct units");
        const dimensions=q.units.map(unit=>createMeasurement(0,unit).dimension);
        if(dimensions.some(d=>d!==dimensions[0])) throw Error("Quantity units must share a dimension");
      }
      if(q.min!==undefined&&!Number.isFinite(q.min)) throw Error("Invalid minimum");
      if(q.max!==undefined&&!Number.isFinite(q.max)) throw Error("Invalid maximum");
      if(q.min!==undefined&&q.max!==undefined&&q.min>q.max) throw Error("Invalid bounds");
    }
  }
  walk(template.questions,0); return template;
}
export function visibleQuestions(template,answers={}) {
  const out=[];
  function visit(questions,depth) {
    for(const q of questions) {
      out.push({question:q,depth});
      if(q.type==="choice"&&own(answers,q.id)) {
        const option=q.options.find(o=>o.value===answers[q.id]);
        if(option?.questions) visit(option.questions,depth+1);
      }
    }
  }
  visit(template.questions,0); return out;
}
// Switching a parent response removes inactive descendants, including required
// fields. Submission also independently excludes any injected hidden answers.
export function pruneAnswers(template,answers) {
  return Object.fromEntries(visibleQuestions(template,answers).filter(({question:q})=>own(answers,q.id)).map(({question:q})=>[q.id,answers[q.id]]));
}
export function updateAnswer(template,answers,id,value) {
  if(!visibleQuestions(template,answers).some(({question})=>question.id===id)) return pruneAnswers(template,answers);
  return pruneAnswers(template,{...answers,[id]:value});
}
function isBlank(value) {
  return value===undefined||value===null||(typeof value==="string"&&!value.trim())||
    (typeof value==="object"&&value!==null&&own(value,"value")&&isBlank(value.value));
}
export function validateAnswers(template,rawAnswers={}) {
  const answers={}, errors={};
  for(const {question:q} of visibleQuestions(template,rawAnswers)) {
    const raw=own(rawAnswers,q.id)?rawAnswers[q.id]:undefined;
    if(isBlank(raw)) {if(q.required)errors[q.id]="Required";continue;}
    try {
      let value;
      if(q.type==="choice") {
        if(!q.options.some(o=>o.value===raw))throw Error("Choose a valid option");
        value=raw;
      } else if(q.type==="text") {
        if(typeof raw!=="string"||raw.length>10000)throw Error("Enter text (maximum 10,000 characters)");
        value=raw.trim();
      } else if(q.type==="quantity") {
        if(!raw||!q.units.includes(raw.unit))throw Error("Choose a valid unit");
        value=createMeasurement(raw.value,raw.unit);
        if((q.min!==undefined&&value.normalizedValue<q.min)||(q.max!==undefined&&value.normalizedValue>q.max))throw Error("Quantity outside allowed range");
      } else {
        value=numericValue(raw);
        if((q.type==="count"||q.type==="duration")&&(!Number.isSafeInteger(value)||value<0))throw Error("Enter a nonnegative whole number");
        if((q.min!==undefined&&value<q.min)||(q.max!==undefined&&value>q.max))throw Error("Number outside allowed range");
      }
      answers[q.id]=value;
    } catch(error) {errors[q.id]=error.message;}
  }
  return {answers,errors,valid:Object.keys(errors).length===0};
}
export function createSubmission(template,rawAnswers,{id,recordedAt,sessionContext}) {
  validateTemplate(template);
  if(!validId(id)||!validTime(recordedAt)) throw Error("Invalid submission metadata");
  const result=validateAnswers(template,rawAnswers);
  if(!result.valid)throw Error("Complete all applicable required fields");
  const context=normalizeReviewSessionContext(sessionContext);
  return {id,recordedAt,templateId:template.id,templateVersion:template.version,template:JSON.parse(JSON.stringify(template)),answers:result.answers,...(context?{sessionContext:context}:{})};
}
// Structural equality ignores property insertion order but preserves every
// question, option, constraint and array order. It is not a signature.
function stableSchema(value){
 if(Array.isArray(value))return value.map(stableSchema);
 if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stableSchema(value[k])]));
 return value;
}
export const schemaFingerprint=template=>JSON.stringify(stableSchema(template));
const schemaKey=template=>template.id+":"+template.version;
export function publishedSchemaStatus(template,published=[]){
 const reserved=conditionalFormTemplates.some(t=>t.id===template?.id);
 const match=[...conditionalFormTemplates,...published.filter(t=>!conditionalFormTemplates.some(b=>b.id===t.id))].find(t=>t.id===template?.id&&t.version===template?.version);
 return match?(schemaFingerprint(match)===schemaFingerprint(template)?"published":"conflict"):reserved?"conflict":"historical";
}
// Preserve exact historical schemas; recompute quantities from original units.
// Built-in identities cannot be impersonated. Published custom versions must
// match; conflicting orphan historical versions have no authoritative winner.
export function inspectSubmissions(items,published=[]) {
  const candidates=[],historical=new Map(),ambiguous=new Set(),issues=[];
  const reject=(index,reason)=>issues.push({index,reason});
  for(const [index,item] of (Array.isArray(items)?items:[]).entries()) {
    try {
      if(!item||item.templateId!==item.template?.id||item.templateVersion!==item.template?.version){reject(index,"Submission identity does not match embedded schema");continue;}
      const status=publishedSchemaStatus(item.template,published);
      if(status==="conflict"){reject(index,"Schema conflicts with retained published version or reserved built-in identity");continue;}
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
  for(const {index,submission:s} of candidates){
    if(ambiguous.has(schemaKey(s.template))){reject(index,"Conflicting historical schemas share one version");continue;}
    if(seen.has(s.id)){reject(index,"Duplicate submission identifier");continue;}
    seen.add(s.id);submissions.push(s);
  }
  return {submissions,issues:issues.sort((a,b)=>a.index-b.index)};
}
export function normalizeSubmissions(items,published=[]){return inspectSubmissions(items,published).submissions;}

// Stepper actions obey the same nonnegative integer bounds as validation.
export function adjustCount(question,value,direction){
 const min=Math.max(0,Math.ceil(question.min??0)),max=Math.min(Number.MAX_SAFE_INTEGER,Math.floor(question.max??Number.MAX_SAFE_INTEGER));
 const n=Number(value),current=Number.isSafeInteger(n)?n:min;
 return Math.min(max,Math.max(min,current+(direction<0?-1:1)));
}
