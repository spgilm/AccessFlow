/** Draft and saved roster operations; existing historical charts are never overwritten. */
import {parseMinute} from "./careSchedule.js";
import {text,intervals,normalizeBedCheckNights,createNightPlan,nightSlots} from "./bedCheckValidation.js";

/** Validate the complete roster before returning new profiles with appended empty plans; existing charts are not overwritten. Pure with respect to supplied records. */
export function saveUnitNight(profiles,roster,date,unit,now=Date.now()){
 // Validate distinct roster IDs, match profiles and reject saved dates before copying selected profiles.
 if(!Array.isArray(roster)||!roster.length||new Set(roster.map(r=>r.memberId)).size!==roster.length)throw Error("Choose at least one distinct member");
 const plans=new Map(roster.map(r=>{
  const profile=profiles.find(p=>p.id===r.memberId);
  if(!profile||normalizeBedCheckNights(profile.bedCheckNights).some(n=>n.date===date))throw Error("A member already has a saved chart for this night");
  return [r.memberId,createNightPlan({...r,date,unit},now)];
 }));
 return profiles.map(p=>plans.has(p.id)?{...p,bedCheckNights:[...normalizeBedCheckNights(p.bedCheckNights),{...plans.get(p.id),entries:[]}]}:p);
}

/** Return validated reusable roster settings or null; no historical plan is modified. Pure with respect to supplied records. */
export function normalizeBedCheckPreference(raw){
 // Validate the reusable interval against allowed values.
 try{const unit=text(raw?.unit,80),start=raw.start,end=raw.end;
  if(!unit||!intervals.includes(raw.interval)||parseMinute(start)===parseMinute(end))return null;
  return {unit,start,end,interval:raw.interval};
 }catch{return null;}
}

/** Return updated future roster preferences without modifying saved night schedules. Pure with respect to supplied records. */
export function saveUnitRoster(profiles,roster,unit){
 // Validate every selected member before replacing future preferences in original profile order.
 const name=text(unit,80);
 if(!name||!Array.isArray(roster)||new Set(roster.map(r=>r.memberId)).size!==roster.length)throw Error("Choose a valid unit and distinct members");
 const prefs=new Map(roster.map(r=>{
  const value=normalizeBedCheckPreference({...r,unit:name});
  if(!value||!profiles.some(p=>p.id===r.memberId))throw Error("Choose valid member monitoring preferences");
  return [r.memberId,value];
 }));
 return profiles.map(p=>prefs.has(p.id)?{...p,bedCheckPreference:prefs.get(p.id)}:normalizeBedCheckPreference(p.bedCheckPreference)?.unit===name?{...p,bedCheckPreference:null}:p);
}

/** Return settings from the latest earlier chart date for this unit, without observations. Pure with respect to supplied records. */
export function previousUnitRoster(profiles,date,unit){
 // Collect prior plans, select the newest date and project only its schedule settings.
 const matches=profiles.flatMap(p=>normalizeBedCheckNights(p.bedCheckNights).filter(n=>n.unit===unit.trim()&&n.date<date).map(n=>({memberId:p.id,...n})));
 const latest=matches.reduce((max,n)=>n.date>max?n.date:max,"");
 return {date:latest,roster:matches.filter(n=>n.date===latest).map(({memberId,start,end,interval})=>({memberId,start,end,interval}))};
}

/** Return updated draft settings only for selected members without saved charts. Pure with respect to supplied records. */
export function applySharedNightSchedule(profiles,selected,date,unit,input){
 // Check each selected profile for an existing chart before updating the draft copy.
 const settings=normalizeBedCheckPreference({...input,unit});
 if(!settings)throw Error("Choose a valid interval and different start/end times");
 // Validate local dates and DST boundaries just as saving a chart would.
 createNightPlan({...settings,date});
 const next={...selected};
 // Traverse the original roster in order, leaving existing saved nights untouched.
 for(const p of profiles)if(selected[p.id]?.included&&!normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date))
  next[p.id]={...selected[p.id],start:settings.start,end:settings.end,interval:settings.interval};
 return next;
}

/** Return members removed or moved by a proposed future roster; no state changes. Pure with respect to supplied records. */
export function reusableRosterChanges(profiles,roster,unit){
 // Index selected IDs and visit profiles to identify future assignment changes.
 const name=text(unit,80),ids=new Set(roster.map(r=>r.memberId));
 const removed=[],moved=[];
 // Traverse the original roster in order, leaving existing saved nights untouched.
 for(const p of profiles){
  const prior=normalizeBedCheckPreference(p.bedCheckPreference);
  if(prior?.unit===name&&!ids.has(p.id))removed.push({memberId:p.id,name:p.name});
  if(prior&&prior.unit!==name&&ids.has(p.id))moved.push({memberId:p.id,name:p.name,from:prior.unit});
 }
 return {removed,moved};
}

/** Return reusable or historical schedule defaults for one member without silently inheriting another unit. Pure with respect to supplied records. */
export function rosterDraftSettings(profile,date,unit){
 // Select the most recent matching unit plan from a normalized copy.
 const name=unit.trim(),pref=normalizeBedCheckPreference(profile.bedCheckPreference);
 if(pref?.unit===name)return {included:true,start:pref.start,end:pref.end,interval:pref.interval};
 const plan=normalizeBedCheckNights(profile.bedCheckNights).filter(n=>n.unit===name&&n.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0];
 return {included:false,start:plan?.start??"20:00",end:plan?.end??"06:00",interval:plan?.interval??15};
}

/** Return draft schedule counts and per-member validation errors without saving plans. Pure with respect to supplied records. */
export function previewNightRoster(profiles,selected,date,unit,now=Date.now()){
 // Count only eligible new plans, retaining validation errors by member.
 const rows=[],errors=[];
 // Traverse the original roster in order, leaving existing saved nights untouched.
 for(const p of profiles){
  const s=selected[p.id];if(!s?.included||normalizeBedCheckNights(p.bedCheckNights).some(n=>n.date===date))continue;
  try{const plan=createNightPlan({...s,date,unit},now);rows.push({memberId:p.id,count:nightSlots(plan).length});}
  catch(e){errors.push({memberId:p.id,name:p.name,message:e.message});}
 }
 return {rows,errors,totalChecks:rows.reduce((n,r)=>n+r.count,0)};
}