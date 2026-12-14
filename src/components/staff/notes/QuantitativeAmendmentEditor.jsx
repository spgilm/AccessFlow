/** Explicit quantitative correction against an original observation. Preserve original units and source value; submit next revision with supersedes identity and reason. */
import {useState} from "react";
import {createId} from "../../../utils/formatters.js";
import {units} from "../../../utils/measurement.js";
import {quantitativeField,reviewerLabel} from "../../../utils/careReviewEvents.js";
const labels={quantity:"Fluid volume",sleepMinutes:"Sleep minutes",mealPercent:"Meal consumption (%)"};
function display(field,value){return field==="quantity"?value.originalValue+" "+units[value.originalUnit].label:String(value)+(field==="sleepMinutes"?" min":"%");}
export default function QuantitativeAmendmentEditor({row,history,onRecord}){
 const field=quantitativeField(row),prior=history.at(-1);
 const [value,setValue]=useState(""),[unit,setUnit]=useState(row.quantity?.originalUnit??"mL"),[reason,setReason]=useState(""),[message,setMessage]=useState("");
 if(!field)return null;
 function save(e){
  e.preventDefault();
  try{
   onRecord({id:createId("care-amendment"),type:"quantitative-amendment",observationId:row.id,field,value:field==="quantity"?{originalValue:value,originalUnit:unit}:value,note:reason,recordedAt:Date.now(),version:(prior?.version??0)+1,supersedes:prior?.id??null});
   setValue("");setReason("");setMessage("Amendment recorded. Original value retained.");
  }catch(error){setMessage(error.message);}
 }
 return <details className="af-care-amendment">
  <summary>Quantitative amendments ({history.length})</summary>
  <p>Original {labels[field]}: <strong>{display(field,row[field])}</strong></p>
  {prior?<p>Latest amended value: <strong>{display(field,prior.value)}</strong></p>:null}
  {history.length?<ol className="af-review-history">{history.map(e=><li key={e.id}>Version {e.version}: {display(field,e.value)} · {new Date(e.recordedAt).toLocaleString()} · {reviewerLabel(e)}<p>{e.note}</p></li>)}</ol>:null}
  <form className="af-review-form" onSubmit={save}>
   <label>Corrected {labels[field]}<input type="number" step={field==="sleepMinutes"?1:"any"} required value={value} onChange={e=>setValue(e.target.value)}/></label>
   {field==="quantity"?<label>Corrected unit<select value={unit} onChange={e=>setUnit(e.target.value)}>{Object.entries(units).filter(([,u])=>u.dimension==="volume").map(([id,u])=><option key={id} value={id}>{u.label}</option>)}</select></label>:null}
   <label>Reason for amendment<textarea required maxLength={2000} value={reason} onChange={e=>setReason(e.target.value)}/></label>
   <p className="field-help">Original source, event time and value remain unchanged. This version is visible only in the separately labelled amended projection.</p>
   <button className="secondary-button" type="submit">Save quantitative amendment</button>
  </form>
  {message?<p role="status">{message}</p>:null}
 </details>;
}
