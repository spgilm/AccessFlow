/** Read-only historical and handoff projections; suggestions are never observations. */
import {dayParts,timestamp,normalizeBedCheckNights,nightSlots,currentCheck,carriedCheck} from "./bedCheckValidation.js";

/** Count directly documented, due and upcoming slots for a night at now; suggestions remain unrecorded. Pure with respect to supplied records. */
export function nightSummary(night,now=Date.now()){
 // Visit scheduled slots in order and count only latest explicit entries.
 const counts={scheduled:0,observed:0,loa:0,unobserved:0,pending:0,upcoming:0};
 // Visit every saved scheduled slot once for the derived counts; no entry is written.
 for(const slot of nightSlots(night)){
  counts.scheduled++;
  const entry=currentCheck(night,slot);
  if(entry)counts[entry.source==="staff-observation"?"observed":entry.status]++;
  else counts[slot<=now?"pending":"upcoming"]++;
 }
 return counts;
}

/** Build a chronological matrix from saved member plans matching unit and night-start date. Pure with respect to supplied records. */
export function unitNightRows(profiles,date,unit){
 // Project matching saved charts in profile order, then sort newly built rows by time.
 const members=profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.date===date&&n.unit===unit).map(n=>({memberId:p.id,name:p.name,night:n})));
 const rows=new Map();
 // Collect member slots into shared rows, preserving roster order within each row.
 for(const member of members)for(const slot of nightSlots(member.night)){
  if(!rows.has(slot))rows.set(slot,[]);
  rows.get(slot).push({...member,slot});
 }
 return {members,rows:[...rows].sort((a,b)=>a[0]-b[0])};
}

/** Count reported LOA coverage separately from actionable and suggested due slots. Pure with respect to supplied records. */
export function nightRangeSummary(night,now=Date.now()){
 // Visit each scheduled slot and distinguish absence range coverage from actionable work.
 const counts={loaRangeDue:0,loaRangeUpcoming:0,suggestedDue:0,actionableDue:0};
 // Visit every saved scheduled slot once for the derived counts; no entry is written.
 for(const slot of nightSlots(night)){
  if(currentCheck(night,slot))continue;
  const carry=carriedCheck(night,slot);
  if(carry?.loaRange)counts[slot<=now?"loaRangeDue":"loaRangeUpcoming"]++;
  else if(slot<=now){counts.actionableDue++;if(carry)counts.suggestedDue++;}
 }
 return counts;
}

/** Return member-level summaries and range counts for the provided chart at now. Pure with respect to supplied records. */
export function unitHandoff(chart,now=Date.now()){
 // Map each chart member to independent derived counts.
 return chart.members.map(m=>({...m,summary:nightSummary(m.night,now),range:nightRangeSummary(m.night,now)}));
}

/** Aggregate latest eligible recorded statuses and separate range coverage for the selected week or month. Pure with respect to supplied records. */
export function bedCheckHistory(profiles,unit,date,period="week",now=Date.now()){
 // Select eligible nights by date and unit, then aggregate latest entries by scheduled slot.
 const [y,m,d]=dayParts(date);
 if(!["week","month"].includes(period))throw Error("Choose week or month");
 const start=new Date(Date.UTC(y,m-1,period==="week"?d-6:1)).toISOString().slice(0,10);
 const members=profiles.flatMap(p=>{
  const nights=normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.unit===unit.trim()&&n.date>=start&&n.date<=date);
  if(!nights.length)return [];
  const counts={nights:nights.length,scheduled:0,asleep:0,awake:0,toilet:0,other:0,loa:0,unobserved:0,loaRangeDue:0,actionableDue:0,upcoming:0};
  // Aggregate each eligible night independently before combining totals.
  for(const n of nights){
   const summary=nightSummary(n,now),range=nightRangeSummary(n,now);
   counts.scheduled+=summary.scheduled;counts.upcoming+=summary.upcoming;
   counts.loaRangeDue+=range.loaRangeDue;counts.actionableDue+=range.actionableDue;
   // Count only the latest explicit entry for each scheduled slot.
   for(const t of nightSlots(n)){const entry=currentCheck(n,t);if(entry)counts[entry.status]++;}
  }
  return [{memberId:p.id,name:p.name,...counts}];
 });
 return {start,end:date,members};
}

/** Return chronological daily aggregates for the requested reporting period; do not infer continuous sleep. Pure with respect to supplied records. */
export function bedCheckNightTrend(profiles,unit,date,period="week",now=Date.now()){
 // Collect distinct dates in range, sort them and aggregate each member's scheduled slots.
 const range=bedCheckHistory(profiles,unit,date,period,now);
 const dates=[...new Set(profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.unit===unit.trim()&&n.date>=range.start&&n.date<=range.end).map(n=>n.date)))].sort();
 return dates.map(day=>{
  const chart=unitNightRows(profiles,day,unit.trim()),counts={date:day,members:chart.members.length,scheduled:0,awake:0,asleep:0,otherObserved:0,loaEntries:0,loaRangeDue:0,notObserved:0,outstanding:0,upcoming:0};
  // Aggregate each member once without changing the underlying chart.
  for(const m of chart.members){
   const s=nightSummary(m.night,now),r=nightRangeSummary(m.night,now);
   counts.scheduled+=s.scheduled;counts.loaEntries+=s.loa;counts.loaRangeDue+=r.loaRangeDue;counts.notObserved+=s.unobserved;counts.outstanding+=r.actionableDue;counts.upcoming+=s.upcoming;
   // Count explicit observations by scheduled slot, not by number of corrections.
   for(const slot of nightSlots(m.night)){const e=currentCheck(m.night,slot);if(e?.status==="awake")counts.awake++;else if(e?.status==="asleep")counts.asleep++;else if(e?.source==="staff-observation")counts.otherObserved++;}
  }
  return counts;
 });
}

/** Return a read-only historical projection at a recording cutoff; omit later plans and entries. Pure with respect to supplied records. */
export function projectBedCheckProfiles(profiles,asOf){
 // Copy profiles, filter plans by creation time and entries by actual recorded time.
 if(!timestamp(asOf))throw Error("Choose a valid recording cutoff");
 return profiles.map(p=>({...p,bedCheckNights:normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.createdAt<=asOf).map(n=>({...n,entries:n.entries.filter(e=>e.recordedAt<=asOf)}))}));
}