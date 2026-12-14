/** Compare retained and incoming historical handoff snapshots before full workspace replacement. */
import {normalizeHandoffReviews} from "./handoffReview.js";
import {inspectHistoricalFields} from "./backupFieldIntegrity.js";
const category="Historical handoff replacement";
/** Compare both directions so neither omitted nor added historical fields can pass as exact matches. */
function sameRow(a,b){
 return !inspectHistoricalFields(category,a,b,1).fields.length&&!inspectHistoricalFields(category,b,a,1).fields.length;
}
/** Pure comparison scoped by member and review identity. Only counts and generic reasons leave this boundary. */
export function inspectHandoffReplacement(currentProfiles=[],incomingProfiles=[]){
 const summary={retained:0,omitted:0,added:0,conflicts:0,omittedMembers:0};
 const issues=[],incoming=new Map(incomingProfiles.map(p=>[p.id,p]));
 const current=new Map(currentProfiles.map(p=>[p.id,p]));
 // Each member is compared independently; identical IDs in different members are not interchangeable.
 for(const p of currentProfiles){
  const raw=p.handoffReviews,rows=normalizeHandoffReviews(p);
  const member=p.name||"Current member";
  const invalid=raw!==undefined&&(!Array.isArray(raw)||raw.length!==rows.length||raw.some((row,i)=>!sameRow(row,rows[i])));
  if(invalid){summary.conflicts++;issues.push({member,category,count:1,reason:"Current historical handoff history failed validation; export and review it before replacement."});}
  const candidate=incoming.get(p.id),next=normalizeHandoffReviews(candidate),byId=new Map(next.map(r=>[r.id,r])),oldIds=new Set(rows.map(r=>r.id));
  let omitted=0,conflicts=0;
  // Match exact snapshots, not report labels, dates or positions.
  for(const row of rows){
   const saved=byId.get(row.id);
   if(!saved){omitted++;continue;}
   if(sameRow(row,saved))summary.retained++;else conflicts++;
  }
  // Equal timestamp records still have original append order; detect reordering of shared identities.
  const sharedOld=rows.filter(r=>byId.has(r.id)).map(r=>r.id);
  const sharedNew=next.filter(r=>oldIds.has(r.id)).map(r=>r.id);
  if(sharedOld.some((id,i)=>id!==sharedNew[i]))conflicts++;
  summary.omitted+=omitted;
  if(omitted)summary.omittedMembers++;
  summary.conflicts+=conflicts;
  if(conflicts)issues.push({member,category,count:conflicts,reason:"Incoming history conflicts with retained review identity, exact snapshot or append order."});
  summary.added+=next.filter(r=>!oldIds.has(r.id)).length;
 }
 // New member histories are additions, never matched to unrelated retained identities.
 for(const p of incomingProfiles)if(!current.has(p.id))summary.added+=normalizeHandoffReviews(p).length;
 return {summary,issues};
}
