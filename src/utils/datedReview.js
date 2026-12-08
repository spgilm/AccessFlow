import {localDateKey,reportingWindow} from "./careSchedule.js";
// Report only records with an explicit calendar association. The editor's
// legacy activity fallback is intentionally not used for historical reports.
export function recordedSchedule(profile,date){
  const activities=profile?.schedulesByDate?.[date]?.activities;
  return {recorded:Array.isArray(activities),activities:Array.isArray(activities)?activities:[]};
}
export function recordsForDay(records,date){
  if(!date)return [];
  return (Array.isArray(records)?records:[]).filter(row=>{
    if(!row)return false;
    if(typeof row.date==="string"&&row.date)return row.date===date;
    const t=typeof row.createdAt==="string"?Date.parse(row.createdAt):row.createdAt;
    return Number.isFinite(t)&&localDateKey(t)===date;
  });
}
export function careReviewCounts(rows,date,schedule){
  const counts={observed:0,"self-report":0,other:0};
  let window;
  try{window=reportingWindow(date,"day",schedule);}catch{return counts;}
  for(const row of rows){
    if(row.occurredAt<window.start||row.occurredAt>=window.end)continue;
    const group=row.source==="observed"?"observed":["member","assisted","reported"].includes(row.source)?"self-report":"other";
    counts[group]++;
  }
  return counts;
}
// A candidate is a prompt to review two original records, not a duplicate
// verdict. Never collapse source categories or alter the recorded totals.
export function possibleCarePairs(rows,limit=30){
  const sorted=rows.filter(r=>Number.isFinite(r.occurredAt)).slice().sort((a,b)=>a.occurredAt-b.occurredAt);
  const candidates=[];
  for(let i=0;i<sorted.length;i++){
    const a=sorted[i];
    for(let j=i+1;j<sorted.length&&sorted[j].occurredAt-a.occurredAt<=300000;j++){
      const b=sorted[j];
      if(a.id===b.id||a.kind!==b.kind||a.status!==b.status||a.kind==="bed-check")continue;
      candidates.push({first:a,second:b});
      if(candidates.length>=limit)return candidates;
    }
  }
  return candidates;
}
