import { useEffect, useMemo, useState } from "react";
import { createId } from "../../../utils/formatters.js";
import { convertMeasurement, totalMeasurements, units, volumeUnit } from "../../../utils/measurement.js";
import { addCounter, adjustCounter, elapsedMilliseconds, formatDuration, recordMeasurement, startEventTimer, stopEventTimer, trackingForProfile } from "../../../utils/tracking.js";

const kinds=[["fluid-intake","Fluid intake"],["fluid-output","Fluid output"]];
const formatNumber = value => value.toLocaleString(undefined,{maximumFractionDigits:2});
const formatTime = value => new Date(value).toLocaleString();

export default function StructuredTrackingPanel({ profile, onUpdateTracking }) {
  const state=useMemo(()=>trackingForProfile(profile),[profile?.tracking]);
  const [kind,setKind]=useState("fluid-intake");
  const [amount,setAmount]=useState("");
  const [timerLabel,setTimerLabel]=useState("Behavioral episode");
  const [counterLabel,setCounterLabel]=useState("Target behavior");
  const [now,setNow]=useState(()=>Date.now());
  const [error,setError]=useState("");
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
  function saveMeasurement(value) {
    try {
      const entry={id:createId("measurement"),kind,value,unit,occurredAt:Date.now()};
      // Validate before queuing a React state update.
      recordMeasurement(state,entry);
      update(current=>recordMeasurement(current,entry));
      setAmount("");
    } catch(err) { setError(err.message); }
  }
  function changeSystem(system) {
    // Convert a partially entered quantity instead of silently changing its meaning.
    if(amount.trim()) {
      try { setAmount(String(convertMeasurement(amount,unit,volumeUnit(system)))); }
      catch { setAmount(""); }
    }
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
  const matching=state.measurements.filter(x=>x.kind===kind);
  const total=totalMeasurements(matching,unit);
  if (!profile) return null;
  return <section className="panel" aria-label="Structured tracking">
    <h2>Measurement and event tracking</h2>
    <p className="field-help">Fictional observations only. Timers are documentation aids, not medical alarms. Records are stored with this profile.</p>
    <h3>Fluid intake and output</h3>
    <div className="row-actions" role="group" aria-label="Measurement system">
      <button type="button" className="secondary-button" aria-pressed={state.unitSystem==="us"} onClick={()=>changeSystem("us")}>US customary (fl oz)</button>
      <button type="button" className="secondary-button" aria-pressed={state.unitSystem==="metric"} onClick={()=>changeSystem("metric")}>Metric (mL)</button>
    </div>
    <label>Measurement type <select value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    <p><strong>All recorded {kind==="fluid-intake"?"intake":"output"}: {formatNumber(total)} {units[unit].label}</strong></p>
    <form onSubmit={e=>{e.preventDefault();saveMeasurement(amount);}}>
      <label>Quantity ({units[unit].label}) <input type="number" min="0" step="any" required value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <button type="submit" className="secondary-button">Record quantity</button>
    </form>
    <div className="row-actions" aria-label="Quick quantities">{(unit==="mL"?[50,100,125,250,500]:[2,4,6,8,12,16]).map(value=><button type="button" className="secondary-button" key={value} onClick={()=>saveMeasurement(value)}>+ {value} {units[unit].label}</button>)}</div>
    <h4>Recent measurements</h4>
    {matching.length===0?<p>No measurements.</p>:<ul>{matching.slice(-5).reverse().map(entry=><li key={entry.id}>{formatNumber(entry.originalValue)} {units[entry.originalUnit].label} — {formatTime(entry.occurredAt)}</li>)}</ul>}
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
    {state.counters.map(counter=><div className="row-actions" key={counter.id}>
      <span>{counter.label}: <strong>{counter.count}</strong></span>
      <button type="button" className="secondary-button" aria-label={"Subtract one from "+counter.label} disabled={counter.count===0} onClick={()=>{const time=Date.now();update(current=>adjustCounter(current,counter.id,-1,time));}}>−1</button>
      <button type="button" className="secondary-button" aria-label={"Add one to "+counter.label} onClick={()=>{const time=Date.now();update(current=>adjustCounter(current,counter.id,1,time));}}>+1</button>
    </div>)}
    {error?<p role="alert">{error}</p>:null}
  </section>;
}
