/** Controlled answer inputs; emits changes only through the supplied callback. */
import {adjustCount} from "../../../utils/conditionalForms.js";
import {convertMeasurement,units} from "../../../utils/measurement.js";
import {elapsedMilliseconds} from "../../../utils/tracking.js";
// Render an accessible input for the supplied question/value and emit user-selected values.
export function QuestionInput({question:q,value,onChange,tracking,inputId,error}) {
  const accessibility={"aria-invalid":error?true:undefined,"aria-describedby":error?inputId+"-error":undefined};
  // Select input behavior by question type.
  if(q.type==="choice") return <select id={inputId} {...accessibility} value={value??""} onChange={e=>onChange(e.target.value)}>
    <option value="">Select an answer</option>{q.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
  </select>;
  // Select input behavior by question type.
  if(q.type==="text") return <textarea id={inputId} {...accessibility} value={value??""} onChange={e=>onChange(e.target.value)}/>;
  // Select input behavior by question type.
  if(q.type==="quantity") {
    const preferred=tracking.unitSystem==="us"?"us_fl_oz":"mL";
    const unit=value?.unit??(q.units.includes(preferred)?preferred:q.units[0]);
    // Render declared quantity units in order and convert only on explicit selection.
    return <div className="row-actions">
      <input id={inputId} {...accessibility} type="number" step="any" value={value?.value??""} onChange={e=>onChange({unit,value:e.target.value})}/>
      <select aria-label={q.label+" unit"} value={unit} onChange={e=>{
        const next=e.target.value;
        let amount=value?.value??"";
        if(amount!=="") {try{amount=String(convertMeasurement(amount,unit,next));}catch{amount="";}}
        onChange({unit:next,value:amount});
      }}>{q.units.map(u=><option key={u} value={u}>{units[u].label}</option>)}</select>
    </div>;
  }
  const integer=q.type==="count"||q.type==="duration";
  return <div>
    <input id={inputId} {...accessibility} type="number" step={integer?1:"any"} min={q.min??(integer?0:undefined)} max={q.max} value={value??""} onChange={e=>onChange(e.target.value)}/>
    {q.type==="count"?<div className="row-actions">
      <button type="button" className="secondary-button" aria-label={"Decrease "+q.label} onClick={()=>onChange(adjustCount(q,value,-1))}>−1</button>
      <button type="button" className="secondary-button" aria-label={"Increase "+q.label} onClick={()=>onChange(adjustCount(q,value,1))}>+1</button>
    </div>:null}
    {/* Offer stopped timers only and copy elapsed seconds by selected identity. */}
    {q.type==="duration"&&tracking.timers.some(t=>t.endedAt!==null)?<label>Copy duration from a stopped event timer
      <select value="" onChange={e=>{const t=tracking.timers.find(t=>t.id===e.target.value);if(t?.endedAt!==null&&t)onChange(Math.floor(elapsedMilliseconds(t,t.endedAt)/1000));}}>
        <option value="">Choose a timer</option>{tracking.timers.filter(t=>t.endedAt!==null).map(t=><option key={t.id} value={t.id}>{t.label} — {new Date(t.startedAt).toLocaleString()}</option>)}
      </select>
    </label>:null}
  </div>;
}
