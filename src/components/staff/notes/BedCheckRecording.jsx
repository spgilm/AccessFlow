/** Explicit quick-record and leave-of-absence return workflows. Preserve scheduled slot, stale-entry expectations and confirmation; no inferred Awake/Asleep status. */
import {useState,useEffect,useRef} from "react";
import {nightTimeLabel,currentCheck,recordingRound,earlyLoaReturnOptions,recordingQueues,initialRecordingQueue} from "../../../utils/unitBedChecks.js";
import {CheckCell} from "./BedCheckCell.jsx";
import {QuickCheck, LoaReturnCard} from "./BedCheckRecordingCards.jsx";
import {shortStatus} from "./bedCheckLabels.js";

/** Render current/earlier queues, explicit recording and saved receipts. Focus feedback only after matching saved identity. */
export function RecordingView({chart,date,staff,now,onRecord,onReview,onSetup}){
 const [selected,setSelected]=useState(null),[chosenQueue,setChosenQueue]=useState(()=>initialRecordingQueue(chart,now)),[receipt,setReceipt]=useState(null),[correcting,setCorrecting]=useState(false);
 const {remaining,nextScheduled}=recordingRound(chart,null,now),queues=recordingQueues(chart,now);
 const mode=chosenQueue,rounds=queues[mode];
 const round=rounds.find(([t])=>t===selected)??rounds.find(([t])=>selected!==null&&t>selected)??rounds[0]??null;
 const returns=earlyLoaReturnOptions(chart,now);
 const savedMember=receipt?chart.rows.find(([t])=>t===receipt.slot)?.[1].find(m=>m.memberId===receipt.memberId):null;
 const savedEntry=savedMember?currentCheck(savedMember.night,savedMember.slot):null;
 const receiptConfirmed=savedEntry?.id===receipt?.id&&Boolean(receipt);
 const heading=useRef(null),feedback=useRef(null);
 useEffect(()=>{if(receiptConfirmed)feedback.current?.focus();},[receiptConfirmed,receipt?.id]);
 // Submit an explicitly chosen status through the supplied callback; keep local feedback or receipt state aligned with the result.
 function record(memberId,date,input){onRecord(memberId,date,input);setReceipt({memberId,slot:input.scheduledFor,id:input.id});setCorrecting(false);}
 // Switch the visible queue and reset local round selection.
 function changeQueue(value){setChosenQueue(value);setSelected(null);}
 return <section className="af-night-recording" aria-label="Perform bed checks">
  <h3>Perform checks</h3>
  {!chart.members.length?<><p>No saved member schedules for this unit and night.</p><button type="button" className="secondary-button" onClick={onSetup}>Set up this night</button></>:<>
   <p role="status" tabIndex={-1} ref={heading} className="af-quick-progress"><strong>{remaining}</strong> due checks left · {queues.currentCount} current · {queues.earlierCount} earlier</p>
   {receiptConfirmed?<section className="af-quick-receipt" aria-label="Last saved check"><p tabIndex={-1} ref={feedback} role="status"><strong>Saved: {savedMember.name} — {shortStatus[savedEntry.status]}</strong><span className="af-quick-receipt-time">Scheduled {nightTimeLabel(savedMember.slot,savedMember.night.zone)} · Recorded {nightTimeLabel(savedEntry.recordedAt,savedMember.night.zone)}</span></p><button type="button" className="secondary-button" aria-expanded={correcting} onClick={()=>setCorrecting(v=>!v)}>{correcting?"Close correction":"Correct last saved check"}</button>{correcting?<CheckCell key={savedEntry.id} member={savedMember} date={date} staff={staff} now={Math.max(now,savedEntry.recordedAt)} onRecord={record}/>:null}</section>:null}
   {!staff.trim()&&(remaining||returns.length)?<p className="af-quick-instruction">Enter your staff initials above to record checks.</p>:null}
   <div className="af-quick-queue-nav" aria-label="Recording queue"><button type="button" data-queue="current" aria-pressed={mode==="current"} className="secondary-button" onClick={()=>changeQueue("current")}>Current checks ({queues.currentCount})</button><button type="button" data-queue="earlier" aria-pressed={mode==="earlier"} className="secondary-button" onClick={()=>changeQueue("earlier")}>Earlier checks ({queues.earlierCount})</button></div>
   {mode==="earlier"&&queues.earlierCount?<p className="af-quick-earlier-note">Earlier scheduled checks. Document a past observation only if it actually occurred at that check. If missed, use Not observed; do not use a present observation for an earlier slot.</p>:null}
   {round?<><h4 className="af-quick-round-time">{mode==="current"?"Current scheduled round: ":"Earlier scheduled round: "}{nightTimeLabel(round[0],round[1][0].night.zone)}</h4>
    <p className="field-help">Record only what was actually observed at the scheduled check. If it was missed, report Not observed. A late entry retains its real recording time.</p>
    {rounds.length>1?<div className="af-quick-round-nav"><label>Choose outstanding round<select value={round[0]} onChange={e=>setSelected(Number(e.target.value))}>{rounds.map(([t,m])=><option key={t} value={t}>{nightTimeLabel(t,m[0].night.zone)} · {m.length} left</option>)}</select></label></div>:null}
    <div className="af-quick-grid">{round[1].map(m=><QuickCheck key={mode+"-"+m.memberId+"-"+m.slot} member={m} date={date} staff={staff} onRecord={record} mode={mode}/>)}</div>
   </>:<p className="af-quick-empty" role="status">{mode==="current"&&queues.earlierCount?(queues.active?"No current checks outstanding. ":"Current monitoring intervals have ended. ")+"Earlier checks still need documentation. Select Earlier checks to review them.":remaining?"No outstanding checks in this queue. Select Current checks to review due work.":nextScheduled?"No checks due yet or outstanding. Next scheduled round: "+nightTimeLabel(nextScheduled,chart.rows.find(([t])=>t===nextScheduled)[1][0].night.zone):"No outstanding due checks in this saved night."}</p>}
   {returns.length?<details className="af-loa-returns"><summary>Reported away — {returns.length} {returns.length===1?"member":"members"} · document return</summary><p>Report an early return only when actually observed at a due scheduled check. No earlier checks are backfilled.</p>{returns.map(m=><LoaReturnCard key={m.memberId+"|"+m.rangeId} member={m} date={date} staff={staff} onRecord={record}/>)}</details>:null}
   <button type="button" className="secondary-button" onClick={onReview}>Review or correct a saved check</button>
  </>}
 </section>;
}
