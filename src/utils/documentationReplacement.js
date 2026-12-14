/** Portable legacy documentation identity checks. Preserve payloads without inventing provenance. */
export const savedDocumentationCollections=Object.freeze([
 ["Support and communication events","supportEvents"],
 ["Support observations","supportObservations"],
 ["Member check-ins","checkIns"],
 ["Saved session notes","sessionNotes"]
]);
const object=value=>Boolean(value&&typeof value==="object"&&!Array.isArray(value));
const validId=id=>typeof id==="string"&&id.trim().length>0;
/** Older saved events need not have all modern fields, but identity must be unambiguous. */
export function validSavedDocumentation(raw){
 if(raw===undefined||raw===null)return true;
 if(!Array.isArray(raw))return false;
 const seen=new Set();
 for(const row of raw){
  if(!object(row)||!validId(row.id)||seen.has(row.id))return false;
  seen.add(row.id);
 }
 return true;
}
/** Daily notes are editable date-keyed working records, not immutable submissions. */
export function validDailyDocumentation(raw){
 if(raw===undefined||raw===null)return true;
 if(!object(raw))return false;
 return Object.entries(raw).every(([date,row])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date&&object(row)&&(row.date===undefined||row.date===date));
}
