/** Compare immutable residential histories before whole-workspace replacement.
 * All inputs are fictional profile snapshots; never merge, sort or rewrite records.
 */
import {inspectHistoricalFields} from "./backupFieldIntegrity.js";
import {schemaFingerprint} from "./conditionalForms.js";
const versionKey=t=>JSON.stringify([t.id,t.version]);
const planKey=r=>JSON.stringify([r.planId,r.revision]);
const id=r=>r.id;
const collections=[
 ["Care plan revisions",p=>p?.carePlanRevisions,id,true,planKey],
 ["Published form versions",p=>p?.formWorkspace?.templates,versionKey,false],
 ["Submitted forms",p=>p?.formSubmissions,id,true],
 ["Care observations",p=>p?.careObservations,id,true],
 ["Care review history",p=>p?.careReviewEvents,id,true],
 ["Care schedule revisions",p=>p?.careScheduleRevisions,id,true],
];
const empty=()=>({retained:0,omitted:0,added:0,conflicts:0});
const array=v=>Array.isArray(v)?v:[];
/** Compare both directions after existing normalization, ignoring JSON object key order only. */
function exact(category,a,b){
 return !inspectHistoricalFields(category,a,b,1).fields.length&&!inspectHistoricalFields(category,b,a,1).fields.length;
}
/** Validate current source fields against canonical rows using the existing documented legacy policy. */
function validCurrent(category,raw,rows,key){
 if(raw===undefined||raw===null)return true;
 if(!Array.isArray(raw)||raw.length!==rows.length)return false;
 return raw.every((r,i)=>r&&rows[i]&&key(r)===key(rows[i])&&!inspectHistoricalFields(category,r,rows[i],i+1).fields.length);
}
/** Compare shared identities and relative append order; a second identity detects plan revision re-keying. */
function compareRows(category,oldRows,newRows,key,ordered,alternate,counts,conflict){
 const before=new Map(oldRows.map(r=>[key(r),r])),after=new Map(newRows.map(r=>[key(r),r]));
 const alternatives=alternate?new Map(newRows.map(r=>[alternate(r),r])):null;
 for(const row of oldRows){
  const saved=after.get(key(row));
  if(!saved){
   if(alternatives?.has(alternate(row)))conflict("Incoming history changes a retained stable revision identity.");
   else counts.omitted++;
  }else if(!exact(category,row,saved))conflict("Incoming history conflicts with a retained immutable record.");
  else counts.retained++;
 }
 counts.added+=newRows.filter(r=>!before.has(key(r))).length;
 if(ordered){
  const left=oldRows.filter(r=>after.has(key(r))).map(key),right=newRows.filter(r=>before.has(key(r))).map(key);
  if(left.some((k,i)=>k!==right[i]))conflict("Incoming history changes the relative append order of retained records.");
 }
}
/** Index published and orphan embedded schemas by exact template version for cross-collection comparison. */
function schemaIndex(p){
 const schemas=new Map();
 for(const t of [...array(p?.formWorkspace?.templates),...array(p?.formSubmissions).map(s=>s.template)])schemas.set(versionKey(t),schemaFingerprint(t));
 return schemas;
}
/** Return category counts and generic diagnostics, never answer text or record identifiers.
 * The caller supplies its existing profile normalizer to avoid a cyclic import.
 */
export function inspectHistoricalReplacement(currentProfiles,incomingProfiles,normalizeProfile){
 const summary={...empty(),omittedMembers:0,collections:[]},issues=[],byCategory=new Map();
 const incoming=new Map(incomingProfiles.map(p=>[p.id,p])),current=new Set(currentProfiles.map(p=>p.id));
 const countsFor=category=>{
  if(!byCategory.has(category))byCategory.set(category,{category,...empty()});
  return byCategory.get(category);
 };
 // A removed member contributes omissions, not conflicts with another member's IDs.
 for(const raw of currentProfiles){
  const p=normalizeProfile(raw),next=incoming.get(p.id),member=p.name||"Current member";
  const priorOmissions=[...byCategory.values()].reduce((n,c)=>n+c.omitted,0);
  function conflict(category,reason){
   countsFor(category).conflicts++;
   issues.push({member,category:category+" replacement",count:1,reason});
  }
  for(const [category,read,key,ordered,alternate] of collections){
   const oldRows=array(read(p)),newRows=array(read(next)),counts=countsFor(category);
   if(!validCurrent(category,read(raw),oldRows,key))conflict(category,"Current retained history failed validation; export and review it before replacement.");
   compareRows(category,oldRows,newRows,key,ordered,alternate,counts,reason=>conflict(category,reason));
  }
  const beforeSchemas=schemaIndex(p),afterSchemas=schemaIndex(next);
  // A different submission ID cannot reintroduce a changed orphan schema under a retained version.
  for(const [key,fingerprint] of beforeSchemas)if(afterSchemas.has(key)&&afterSchemas.get(key)!==fingerprint)conflict("Historical form schemas","Incoming schema conflicts with an original retained template version.");
  const oldNights=array(p.bedCheckNights),newNights=array(next?.bedCheckNights),nightKey=n=>n.date;
  if(!validCurrent("Night charts",raw.bedCheckNights,oldNights,nightKey))conflict("Night charts","Current retained night history failed validation; export and review it before replacement.");
  // Compare night metadata separately so adding valid entries does not rewrite the plan.
  const planOnly=({entries,...plan})=>plan;
  compareRows("Night charts",oldNights.map(planOnly),newNights.map(planOnly),nightKey,false,null,countsFor("Night charts"),reason=>conflict("Night charts",reason));
  const nights=new Map(newNights.map(n=>[n.date,n])),oldDates=new Set(oldNights.map(n=>n.date));
  for(const night of oldNights)compareRows("Bed-check entries",night.entries,nights.get(night.date)?.entries??[],id,true,null,countsFor("Bed-check entries"),reason=>conflict("Bed-check entries",reason));
  for(const night of newNights)if(!oldDates.has(night.date))countsFor("Bed-check entries").added+=night.entries.length;
  if([...byCategory.values()].reduce((n,c)=>n+c.omitted,0)>priorOmissions)summary.omittedMembers++;
 }
 // Count new member histories as additions, not as retained or conflicting identities.
 for(const p of incomingProfiles)if(!current.has(p.id)){
  for(const [category,read] of collections)countsFor(category).added+=array(read(p)).length;
  for(const night of array(p.bedCheckNights)){countsFor("Night charts").added++;countsFor("Bed-check entries").added+=night.entries.length;}
 }
 summary.collections=[...byCategory.values()].filter(c=>c.retained||c.omitted||c.added||c.conflicts);
 for(const c of summary.collections)for(const k of ["retained","omitted","added","conflicts"])summary[k]+=c[k];
 return {summary,issues};
}
