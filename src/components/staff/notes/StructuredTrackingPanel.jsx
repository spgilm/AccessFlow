/** Profile-scoped measurements, timers and counters. Owns entry drafts and display clock; explicit recording, preset and correction commands delegate to immutable tracking reducers. */
import { useEffect, useMemo, useState } from "react";
import RecordingReceipt from "../../shared/RecordingReceipt.jsx";
import { createId } from "../../../utils/formatters.js";
import {careScheduleAt} from "../../../utils/careSchedule.js";
import ReportPeriodPicker from "../../shared/ReportPeriodPicker.jsx";
import { convertMeasurement, totalMeasurements, units, volumeUnit } from "../../../utils/measurement.js";
import { addContainerPreset, containerQuantity, correctMeasurement, savedMeasurementReceipt } from "../../../utils/trackingHistory.js";
import { localDateKey, recordsInWindow, residentialMeasurements } from "../../../utils/residentialReporting.js";
import { addCounter, adjustCounter, elapsedMilliseconds, formatDuration, recordMeasurement, startEventTimer, stopEventTimer, trackingForProfile } from "../../../utils/tracking.js";

const kinds=[["fluid-intake","Fluid intake"],["fluid-output","Fluid output"]];
const formatNumber = value => value.toLocaleString(undefined,{maximumFractionDigits:2});
const formatTime = value => new Date(value).toLocaleString();

export default function StructuredTrackingPanel({ profile, onUpdateTracking }) {
  const state=useMemo(()=>trackingForProfile(profile),[profile?.tracking]);
  const [kind,setKind]=useState("fluid-intake");
  const [amount,setAmount]=useState("");
  const [date,setDate]=useState(()=>localDateKey(Date.now()));
  const [period,setPeriod]=useState("day");
  const [presetName,setPresetName]=useState("");
  const [capacity,setCapacity]=useState("");
  const [fraction,setFraction]=useState("1");
  const [correctionId,setCorrectionId]=useState(""),[expectedCorrectionId,setExpectedCorrectionId]=useState(null);
  const [correctionAmount,setCorrectionAmount]=useState("");
  const [correctionReason,setCorrectionReason]=useState("");
  const [counterReason,setCounterReason]=useState("");
  const [timerLabel,setTimerLabel]=useState("Behavioral episode");
  const [counterLabel,setCounterLabel]=useState("Target behavior");
  const [now,setNow]=useState(()=>Date.now());
  const [error,setError]=useState("");
  const [receiptId,setReceiptId]=useState(null);
  const receipt=savedMeasurementReceipt(state,receiptId);
  const active=state.timers.some(timer=>timer.endedAt===null);
  const unit=volumeUnit(state.unitSystem);
  // Tick only the visible display, never persist a decrementing timer every second.
  useEffect(()=>{
    if (!active) return undefined;
    setNow(Date.now());
    const id=window.setInterval(()=>setNow(Date.now()),1000);
    return ()=>window.clearInterval(id);
  },[active]);
  function update(reducer) { onUpdateTracking(reducer); setError(""); }
  function saveMeasurement(value,sourceUnit=unit) {
    try {
      const recordedAt=Date.now(),entry={id:createId("measurement"),kind,value,unit:sourceUnit,occurredAt:recordedAt,recordedAt};
      // Validate before queuing a React state update.
      recordMeasurement(state,entry);
      update(current=>recordMeasurement(current,entry));
      setReceiptId(entry.id);
      setAmount("");
    } catch(err) { setError(err.message); }
  }
  function changeSystem(system) {
    // Convert a partially entered quantity instead of silently changing its meaning.
    if(amount.trim()) {
      try { setAmount(String(convertMeasurement(amount,unit,volumeUnit(system)))); }
      catch { setAmount(""); }
    }
    if(capacity.trim()){try{setCapacity(String(convertMeasurement(capacity,unit,volumeUnit(system))));}catch{setCapacity("");}}
    if(correctionAmount.trim()){try{setCorrectionAmount(String(convertMeasurement(correctionAmount,unit,volumeUnit(system))));}catch{setCorrectionAmount("");}}
    update(current=>({...current,unitSystem:system}));
  }
  function start() {
    if(!timerLabel.trim()) return;
    const started=Date.now(), id=createId("timer"); setNow(started);
    update(current=>startEventTimer(current,{id,label:timerLabel,now:started}));
  }
  function stop(timer) {
    const ended=Date.now();
    if(ended<timer.startedAt) {setError("Device clock precedes the start time; review the clock before stopping.");return;}
    setNow(ended);update(current=>stopEventTimer(current,timer.id,ended));
  }
  function newCounter() {
    if(!counterLabel.trim()) return;
    const entry={id:createId("counter"),label:counterLabel,now:Date.now()};
    update(current=>addCounter(current,entry));
  }
  function savePreset(e){
    e.preventDefault();try{const p={id:createId("container"),label:presetName,capacity,unit};addContainerPreset(state,p);update(current=>addContainerPreset(current,p));setPresetName("");setCapacity("");}catch(err){setError(err.message);}
  }
  function saveCorrection(e){
    e.preventDefault();try{const input={id:createId("correction"),value:correctionAmount,unit,now:Date.now(),reason:correctionReason,expectedCorrectionId};correctMeasurement(state,correctionId,input);update(current=>correctMeasurement(current,correctionId,input));setReceiptId(correctionId);setCorrectionId("");setCorrectionAmount("");setCorrectionReason("");}catch(err){setError(err.message);}
  }
  function changeCount(counter,delta){
    if(delta<0&&!counterReason.trim()){setError("Enter a counter correction reason first.");return;}
    const time=Date.now(),meta={id:createId("adjustment"),reason:delta<0?counterReason:""};
    update(current=>adjustCounter(current,counter.id,delta,time,meta));if(delta<0)setCounterReason("");
  }
  const rows=useMemo(()=>residentialMeasurements(profile,state),[profile?.formSubmissions,state]);
  const schedule=careScheduleAt(profile,date).schedule;
  const matching=recordsInWindow(rows.filter(x=>x.kind===kind),date,period,"occurredAt",schedule);
  const total=totalMeasurements(matching,unit);
  if (!profile) return null;
  return <section className="panel af-structured-tracking" aria-label="Structured tracking">
    <h2>Measurement and event tracking</h2>
    <p className="field-help">Fictional observations only. Timers are documentation aids, not medical alarms. Records are stored with this profile.</p>
    <h3>Fluid intake and output</h3>
    <p className="field-help">Recording for <strong>{profile.name}</strong>. The date below filters reports; it does not backdate new entries.</p>
    <div className="row-actions" role="group" aria-label="Measurement system">
      <button type="button" className="secondary-button" aria-pressed={state.unitSystem==="us"} onClick={()=>changeSystem("us")}>US customary (fl oz)</button>
      <button type="button" className="secondary-button" aria-pressed={state.unitSystem==="metric"} onClick={()=>changeSystem("metric")}>Metric (mL)</button>
    </div>
    <label>Measurement type <select value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    <div className="row-actions">
      <ReportPeriodPicker date={date} period={period} schedule={schedule} onDate={next=>{setDate(next);setError("");}} onPeriod={setPeriod} onError={setError}/>
    </div>
    <p className="field-help">Reports use the applicable saved schedule time zone, or the device time zone for legacy schedules. New entries use the current time. Meal-form quantities use submission time and appear here without a second stored record. Do not enter the same intake twice.</p>
    <p><strong>Recorded {kind==="fluid-intake"?"intake":"output"}: {formatNumber(total)} {units[unit].label}</strong></p>
    <form className="af-manual-measurement-form" onSubmit={e=>{e.preventDefault();saveMeasurement(amount);}}>
      <label>Quantity ({units[unit].label}) <input type="number" min="0" step="any" required value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <button type="submit" className="secondary-button">Record quantity</button>
    </form>
    {receipt?<RecordingReceipt className="af-measurement-receipt" heading={(receipt.correction?"Corrected: ":"Saved: ")+formatNumber(receipt.current.originalValue)+" "+units[receipt.current.originalUnit].label+" — "+profile.name} recordedAt={receipt.original.recordedAt}>
      {receipt.correction?<small>Original {formatNumber(receipt.original.originalValue)} {units[receipt.original.originalUnit].label} retained. Corrected {formatTime(receipt.correction.recordedAt)}.</small>:null}
      <small>{matching.some(m=>m.source==="manual"&&m.id===receipt.original.id)?"Included in the selected report.":"Outside the selected report filter."}</small>
    </RecordingReceipt>:null}
    <div className="row-actions" aria-label="Quick quantities">{(unit==="mL"?[50,100,125,250,500]:[2,4,6,8,12,16]).map(value=><button type="button" className="secondary-button" key={value} onClick={()=>saveMeasurement(value)}>+ {value} {units[unit].label}</button>)}</div>
    <details><summary>Container presets</summary>
      <form onSubmit={savePreset}>
        <label>Container name <input value={presetName} onChange={e=>setPresetName(e.target.value)} required/></label>
        <label>Capacity ({units[unit].label}) <input type="number" min="0" step="any" value={capacity} onChange={e=>setCapacity(e.target.value)} required/></label>
        <button type="submit" className="secondary-button">Save container</button>
      </form>
      <label>Fraction consumed <select value={fraction} onChange={e=>setFraction(e.target.value)}><option value="1">Full</option><option value="0.75">3/4</option><option value="0.5">Half</option><option value="0.25">Quarter</option></select></label>
      {state.containerPresets.map(p=><div className="row-actions" key={p.id}><button type="button" className="secondary-button" onClick={()=>{const q=containerQuantity(p,Number(fraction));saveMeasurement(q.value,q.unit);}}>Record {p.label} ({formatNumber(convertMeasurement(p.capacity,p.unit,unit))} {units[unit].label} full)</button><button type="button" className="secondary-button" onClick={()=>update(current=>({...current,containerPresets:current.containerPresets.filter(x=>x.id!==p.id)}))}>Remove preset</button></div>)}
    </details>
    <h4>Recent measurements</h4>
    {matching.length===0?<p>No measurements.</p>:<ul>{matching.slice(-10).reverse().map(entry=><li key={entry.source+":"+entry.id}>{formatNumber(entry.originalValue)} {units[entry.originalUnit].label} — {formatTime(entry.occurredAt)} ({entry.source==="form"?"Meal form":entry.correctionId?"Corrected manual entry":"Manual entry"}) {entry.source==="manual"?<small>{entry.recordedAt!==undefined?"Recorded "+formatTime(entry.recordedAt):"Recording time unavailable (legacy)"}</small>:null} {entry.source==="manual"?<button type="button" className="secondary-button" onClick={()=>{setCorrectionId(entry.id);setExpectedCorrectionId(entry.correctionId??null);setCorrectionAmount(String(convertMeasurement(entry.originalValue,entry.originalUnit,unit)));setCorrectionReason("");}}>Correct quantity</button>:null}</li>)}</ul>}
    {correctionId?<form className="af-manual-correction-form" onSubmit={saveCorrection}><h4>Correct selected manual measurement</h4><label>Replacement quantity ({units[unit].label}) <input type="number" min="0" step="any" value={correctionAmount} onChange={e=>setCorrectionAmount(e.target.value)} required/></label><label>Reason <input value={correctionReason} onChange={e=>setCorrectionReason(e.target.value)} required/></label><button type="submit" className="secondary-button">Save correction</button><button type="button" className="secondary-button" onClick={()=>setCorrectionId("")}>Cancel</button></form>:null}
    {state.measurementCorrections.length?<details><summary>Measurement correction history</summary><ul>{state.measurementCorrections.slice().reverse().map(c=><li key={c.id}>{formatTime(c.recordedAt)} — {c.reason}: {formatNumber(c.originalValue)} {units[c.originalUnit].label} (original {state.measurements.find(m=>m.id===c.measurementId)?.originalValue} {units[state.measurements.find(m=>m.id===c.measurementId)?.originalUnit]?.label})</li>)}</ul></details>:null}
    <h3>Elapsed event timers</h3>
    <label>Event label <input value={timerLabel} onChange={e=>setTimerLabel(e.target.value)}/></label>
    <button type="button" className="secondary-button" disabled={!timerLabel.trim()} onClick={start}>Start new timer</button>
    {state.timers.slice().reverse().map(timer=><div className="row-actions" key={timer.id}>
      <span>{timer.label}: <strong>{formatDuration(elapsedMilliseconds(timer,now))}</strong> ({timer.endedAt===null?"Running":"Stopped"})</span>
      <small>Started {formatTime(timer.startedAt)}{timer.endedAt!==null?" · Ended "+formatTime(timer.endedAt):""}</small>
      {timer.endedAt===null?<button type="button" className="secondary-button" onClick={()=>stop(timer)}>Stop {timer.label}</button>:null}
    </div>)}
    <h3>Event counters</h3>
    <label>Counter label <input value={counterLabel} onChange={e=>setCounterLabel(e.target.value)}/></label>
    <button type="button" className="secondary-button" disabled={!counterLabel.trim()} onClick={newCounter}>Add counter</button>
    <label>Reason for subtracting an occurrence <input value={counterReason} onChange={e=>setCounterReason(e.target.value)}/></label>
    {state.counters.map(counter=><div key={counter.id}><div className="row-actions">
      <span>{counter.label}: <strong>{counter.count}</strong></span>
      <button type="button" className="secondary-button" aria-label={"Subtract one from "+counter.label} disabled={counter.count===0} onClick={()=>changeCount(counter,-1)}>−1</button>
      <button type="button" className="secondary-button" aria-label={"Add one to "+counter.label} onClick={()=>changeCount(counter,1)}>+1</button>
    </div><details><summary>Occurrence and correction history</summary><p>Prior count without individual timestamps: {counter.baselineCount}</p><ul>{counter.adjustments.slice().reverse().map(a=><li key={a.id}>{formatTime(a.occurredAt)} — {a.delta>0?"+1":"−1"} {a.reason}</li>)}</ul></details></div>)}
    {error?<p role="alert">{error}</p>:null}
  </section>;
}
