/** Read-only dated projections and advisory possible-pair selection. Never substitute the editable schedule for recorded history or merge observations. */
import {localDateKey,reportingWindow} from "./careSchedule.js";
import {careSourceGroup} from "./careObservations.js";
// Report only records with an explicit calendar association. The editor's
// legacy activity fallback is intentionally not used for historical reports.
/** Return recorded flag and that date's activities; missing history is not today's schedule. */
export function recordedSchedule(profile,date){
  const activities=profile?.schedulesByDate?.[date]?.activities;
  return {recorded:Array.isArray(activities),activities:Array.isArray(activities)?activities:[]};
}
/** Explicit date takes precedence; invalid or unavailable recording times never become dates. */
export function recordDateKey(row){
  if(!row)return null;
  if(typeof row.date==="string"&&row.date)return row.date;
  const t=typeof row.createdAt==="string"?Date.parse(row.createdAt):row.createdAt;
  return Number.isFinite(t)&&Number.isFinite(new Date(t).getTime())?localDateKey(t):null;
}
/** Select by explicit date first, otherwise derive local calendar date from creation time. */
export function recordsForDay(records,date){
  if(!date)return [];
  return (Array.isArray(records)?records:[]).filter(row=>recordDateKey(row)===date);
}
/** Count source groups within a configured reporting window. */
export function careReviewCounts(rows,date,schedule){
  const counts={observed:0,"self-report":0,other:0};
  let window;
  try{window=reportingWindow(date,"day",schedule);}catch{return counts;}
  for(const row of rows){
    if(row.occurredAt<window.start||row.occurredAt>=window.end)continue;
    const group=careSourceGroup(row.source);
    counts[group]++;
  }
  return counts;
}
// A candidate is a prompt to review two original records, not a duplicate
// verdict. Never collapse source categories or alter the recorded totals.
/** Return bounded possible pairs within five minutes; preserve original accounts and totals. */
export function possibleCarePairs(rows,limit=30,sourceGroup="all",include=()=>true){
  if(!Number.isSafeInteger(limit)||limit<1)return [];
  const groups=new Map(),candidates=[];
  for(const row of rows){
    if(!Number.isFinite(row.occurredAt)||row.kind==="bed-check")continue;
    const key=JSON.stringify([row.kind,row.status,row.kind==="task-assistance"?row.task:null]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  for(const sorted of groups.values()){
    sorted.sort((a,b)=>a.occurredAt-b.occurredAt);
    for(let i=0;i<sorted.length;i++){
      for(let j=i+1;j<sorted.length&&sorted[j].occurredAt-sorted[i].occurredAt<=300000;j++){
        if(sorted[i].id===sorted[j].id)continue;
        // Retain the other original account when filtering by source.
        if(sourceGroup!=="all"&&careSourceGroup(sorted[i].source)!==sourceGroup&&careSourceGroup(sorted[j].source)!==sourceGroup)continue;
        if(!include(sorted[i],sorted[j]))continue;
        candidates.push({first:sorted[i],second:sorted[j]});
        if(candidates.length>=limit)return candidates;
      }
    }
  }
  return candidates;
}
