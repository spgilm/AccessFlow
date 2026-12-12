/**
 * Historical backup comparison policy. Pure functions only: no storage,
 * network, UI, or modification of imported records.
 */
// Compare source-present historical fields. Added defaults remain compatible;
// object key order is irrelevant, array order (including revisions) is not.
// Do not disclose values or arbitrary imported keys in diagnostic messages.
/**
 * Recursively detects changes to source-present JSON fields.
 * Missing source values permit added defaults; array length/order must match.
 * Each recursive call descends into one array element or object property.
 */
function changedFields(raw,saved){
 if(raw===undefined)return false;
 if(raw===null||typeof raw!=="object")return raw!==saved;
 if(!saved||typeof saved!=="object"||Array.isArray(raw)!==Array.isArray(saved))return true;
 if(Array.isArray(raw))return raw.length!==saved.length||raw.some((v,i)=>changedFields(v,saved[i]));
 return Object.keys(raw).some(k=>changedFields(raw[k],saved[k]));
}
/** Return only top-level field names, not historical values, for diagnostics. */
function changedTopFields(raw,saved){
 if(!raw||typeof raw!=="object"||!saved||typeof saved!=="object")return changedFields(raw,saved)?["record"]:[];
 return Object.keys(raw).filter(k=>changedFields(raw[k],saved[k]));
}
// Only known field names may be disclosed in a diagnostic; arbitrary keys
// could themselves contain sensitive information.
const knownFields=new Set(["id","templateId","templateVersion","template","observationCategory","answers","observation","observationDraft","sessionContext","source","status","occurredAt","recordedAt","scheduledFor","notes","note","quantity","mealPercent","sleepMinutes","reviewer","reviewedAt","report","profileId","reviewerAttribution","recordedBy","field","value","version","supersedes","originalSource","otherId","disposition","kind","task","planReference","planLink","planId","reference","categories","effectiveAt","reviewDueAt","state","originalValue","originalUnit","normalizedValue","normalizedUnit","dimension","measurementId","reason","staff","loaThroughEnd","start","end","interval","startAt","endAt","zone","createdAt","date","unit","entries","updatedAt","baselineCount","adjustments","count","label","startedAt","endedAt","capacity","templateKey","revision","shifts","bedCheckInterval","bedCheckShift"]);
/** Redact unknown field names and collapse repeated diagnostic labels. */
export function fieldLabels(fields){return [...new Set(fields.map(k=>knownFields.has(k)?k:"other field"))].join(", ");}

/**
 * Compare one retained historical record, applying only documented equivalent
 * legacy representations. Returns changed field names and informational
 * compatibility messages, never actual field values.
 */
export function inspectHistoricalFields(category,raw,saved,position){
 const compatibility=[];
  let comparable=raw;
  if(category==="Unfinished form drafts"&&raw?.revision===0&&saved&&saved.revision===undefined){
   const {revision,...rest}=raw;comparable=rest;
   compatibility.push("Record "+position+": legacy revision 0 is represented as an absent revision; both mean no prior edit revision.");
  }
  if(category==="Night charts"&&Array.isArray(raw?.entries)&&Array.isArray(saved?.entries)){
   const byId=new Map(saved.entries.map(e=>[e.id,e]));let equivalent=0;
   // Match by saved entry ID so flags are never transferred between observations.
   const entries=raw.entries.map(e=>{
    const accepted=byId.get(e?.id);
    if(e?.loaThroughEnd===false&&accepted&&accepted.loaThroughEnd===undefined){
     const {loaThroughEnd,...rest}=e;equivalent++;return rest;
    }
    return e;
   });
   if(equivalent){comparable={...raw,entries};compatibility.push("Record "+position+": "+equivalent+" explicit false LOA range flags use the equivalent absent flag. No absence range or observation was added.");}
  }

 return {fields:changedTopFields(comparable,saved),compatibility};
}
