/** Read-only scheduling and review queues; no persisted observations are created here. */
import {currentCheck,carriedCheck,nightSlots} from "./bedCheckValidation.js";
const ongoing=new Set(["awake","asleep","loa"]);

/** Return whether a due slot needs explicit documentation; caller owns the due-time check. */
function isActionableDue(night,slot){
 return !currentCheck(night,slot)&&!carriedCheck(night,slot)?.loaRange;
}

/** Match a scheduled cell against the review filter at now; read-only, with suggestions distinct from confirmed entries. */
export function matchesBedCheckFilter(night,slot,filter,now){
 return filter==="all"||(filter==="recorded"?Boolean(currentCheck(night,slot)):slot<=now&&isActionableDue(night,slot));
}

/** Select the first due round with actionable work, otherwise the latest due or first scheduled round. Pure with respect to supplied records. */
export function currentRound(chart,now=Date.now()){
 // Filter chronological rows to due work and find the first row with an actionable member.
 const due=chart.rows.filter(([t])=>t<=now);
 const pending=due.find(([t,members])=>members.some(m=>isActionableDue(m.night,t)));
 return pending??due.at(-1)??chart.rows[0]??null;
}

/** Return due rows containing only unrecorded cells without reported LOA range coverage. Pure with respect to supplied records. */
export function outstandingRounds(chart,now=Date.now()){
 // Traverse due rows and their members, discarding empty rows without changing chart order.
 return chart.rows.filter(([slot])=>slot<=now).map(([slot,members])=>[slot,members.filter(m=>isActionableDue(m.night,slot))]).filter(([,members])=>members.length);
}

/** Summarize outstanding rounds and each member's earliest actionable slot. Pure with respect to supplied records. */
export function unitOutstandingSummary(chart,now=Date.now()){
 // Aggregate row sizes and locate each member's due slots in chronological order.
 const rounds=outstandingRounds(chart,now);
 return {roundCount:rounds.length,checkCount:rounds.reduce((sum,[,members])=>sum+members.length,0),earliest:rounds[0]?.[0]??null,
 members:chart.members.map(m=>{const slots=rounds.filter(([,rows])=>rows.some(r=>r.memberId===m.memberId)).map(([slot])=>slot);return {memberId:m.memberId,name:m.name,zone:m.night.zone,count:slots.length,earliest:slots[0]??null};})};
}

/** Return the adjacent actual matrix cell for a navigation key, skipping unscheduled holes. Pure with respect to supplied records. */
export function matrixNeighbor(cells,current,key){
 // Restrict candidates to the current axis, sort a copied collection and find the nearest cell.
 const horizontal=key==="ArrowLeft"||key==="ArrowRight",vertical=key==="ArrowUp"||key==="ArrowDown";
 if(!horizontal&&!vertical&&key!=="Home"&&key!=="End")return null;
 const same=cells.filter(c=>horizontal||key==="Home"||key==="End"?c.row===current.row:c.column===current.column);
 const axis=vertical?"row":"column",sorted=[...same].sort((a,b)=>a[axis]-b[axis]);
 if(key==="Home")return sorted[0]??null;if(key==="End")return sorted.at(-1)??null;
 return key==="ArrowRight"||key==="ArrowDown"?sorted.find(c=>c[axis]>current[axis])??null:sorted.filter(c=>c[axis]<current[axis]).at(-1)??null;
}

/** Return the original chart for all members or a filtered copy for one member. Pure with respect to supplied records. */
export function filterNightChart(chart,memberId="all"){
 // Filter member and row projections by identity; omit empty rows.
 if(memberId==="all")return chart;
 return {members:chart.members.filter(m=>m.memberId===memberId),rows:chart.rows.map(([t,m])=>[t,m.filter(r=>r.memberId===memberId)]).filter(([,m])=>m.length)};
}

/** Select an outstanding round while preserving selection and chronological wraparound. Pure with respect to supplied records. */
export function outstandingRoundFor(chart,selected,now=Date.now()){
 // Search the ordered outstanding rows for the selected or next chronological time.
 const rounds=outstandingRounds(chart,now);
 return rounds.find(([t])=>t===selected)??rounds.find(([t])=>selected!==null&&t>selected)??rounds[0]??null;
}

/** Return the next distinct actionable cell in stable row/member order; navigation never writes. Pure with respect to supplied records. */
export function nextOutstandingCheck(chart,active,now=Date.now()){
 // Index member order and flatten due rows, excluding the active cell before finding the next.
 const index=new Map(chart.members.map((m,i)=>[m.memberId,i]));
 const candidates=outstandingRounds(chart,now).flatMap(([,members])=>members).filter(m=>m.slot!==active.slot||m.memberId!==active.memberId);
 return candidates.find(m=>m.slot>active.slot||(m.slot===active.slot&&index.get(m.memberId)>index.get(active.memberId)))??candidates[0]??null;
}

/** Return selected outstanding round, all due work and next scheduled time. Pure with respect to supplied records. */
export function recordingRound(chart,selected,now=Date.now()){
 // Sum pending members and find the next future row without recording.
 const pending=outstandingRounds(chart,now),round=outstandingRoundFor(chart,selected,now);
 return {round,rounds:pending,remaining:pending.reduce((n,[,members])=>n+members.length,0),nextScheduled:chart.rows.find(([t])=>t>now)?.[0]??null};
}

/** Return eligible due slots for explicitly recording a return from an active reported LOA range. Pure with respect to supplied records. */
export function earlyLoaReturnOptions(chart,now=Date.now()){
 // Walk members and due slots in order to find the latest ongoing report and eligible return slots.
 return chart.members.flatMap(m=>{
  const due=nightSlots(m.night).filter(t=>t<=now),latest=due.map(t=>currentCheck(m.night,t)).filter(e=>e&&ongoing.has(e.status)).at(-1);
  if(latest?.status!=="loa"||!latest.loaThroughEnd)return [];
  const slots=due.filter(t=>t>latest.scheduledFor&&carriedCheck(m.night,t)?.entryId===latest.id&&carriedCheck(m.night,t)?.loaRange);
  return [{...m,rangeId:latest.id,from:latest.scheduledFor,slots}];
 });
}

/** Determine whether a slot is the latest due slot within its member-specific interval. Pure with respect to supplied records. */
export function isCurrentBedCheck(night,slot,now=Date.now()){
 // Find the last scheduled slot at or before now; do not extend expired intervals.
 return slot===nightSlots(night).filter(t=>t<=now).at(-1)&&now<slot+night.interval*60000;
}

/** Choose current or earlier work based on active intervals and future scheduled rows. Pure with respect to supplied records. */
export function initialRecordingQueue(chart,now=Date.now()){
 // Check for future rows only when no interval is active.
 const {active}=recordingQueues(chart,now);
 return active||chart.rows.some(([t])=>t>now)?"current":"earlier";
}

/** Partition actionable work into current and earlier queues without creating observations. Pure with respect to supplied records. */
export function recordingQueues(chart,now=Date.now()){
 // Classify due members by their latest scheduled interval and sum partition sizes.
 const latest=new Map();
 // Index latest due slots in chronological matrix order for each member.
 for(const [slot,members] of chart.rows)if(slot<=now)for(const m of members)latest.set(m.memberId,slot);
 const active=chart.members.some(m=>latest.has(m.memberId)&&now<latest.get(m.memberId)+m.night.interval*60000);
 const current=[],earlier=[];
 // Partition only actionable rows; maintain original round and member ordering.
 for(const [slot,members] of outstandingRounds(chart,now)){
  const isCurrent=m=>latest.get(m.memberId)===slot&&now<slot+m.night.interval*60000;
  const a=members.filter(isCurrent),b=members.filter(m=>!isCurrent(m));
  if(a.length)current.push([slot,a]);if(b.length)earlier.push([slot,b]);
 }
 const count=rows=>rows.reduce((n,[,members])=>n+members.length,0);
 return {active,current,earlier,currentCount:count(current),earlierCount:count(earlier)};
}