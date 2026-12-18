/** Voluntary recreational choice-wheel interaction. Local play state is not a member assessment or persisted outcome. */
import { useEffect, useRef, useState } from "react";
import { initialWheelLabels, wheelColors, wheelDuration, wheelPoint, wheelSector, nextWheelRotation, wheelLabelLines } from "../../../utils/choiceWheel.js";
import MemberIllustration from "../MemberIllustration.jsx";
import {wheelChoiceArt} from "../../../utils/choiceWheel.js";
import "./choiceWheel.css";

function freshChoices() {
  return initialWheelLabels.map((label,index)=>({id:index+1,label}));
}
export default function ChoiceWheel({suspended=false,visuals=true}) {
  const [choices,setChoices]=useState(freshChoices);
  const [rotation,setRotation]=useState(0);
  const [selected,setSelected]=useState(null);
  const [spinning,setSpinning]=useState(false);
  const timer=useRef(null),spinButton=useRef(null),recoverFocus=useRef(false);
  useEffect(()=>{if(!spinning&&recoverFocus.current){recoverFocus.current=false;spinButton.current?.focus();}},[spinning]);
  const busy=useRef(false);
  const generation=useRef(0);
  const [method,setMethod]=useState(null);
  const nextId=useRef(initialWheelLabels.length+1);
  function cancelSpin(){generation.current++;clearTimeout(timer.current);timer.current=null;busy.current=false;}
  useEffect(()=>()=>cancelSpin(),[]);
  useEffect(()=>{if(suspended&&busy.current){cancelSpin();setSpinning(false);setSelected(null);setRotation(0);setMethod(null);}},[suspended]);
  const valid=choices.every(choice=>choice.label.trim());
  const result=selected===null?null:choices[selected];
  function clearResult() {
    setSelected(null);
    setMethod(null);
    setRotation(0);
  }
  function editChoice(id,label) {
    setChoices(current=>current.map(choice=>choice.id===id?{...choice,label}:choice));
    clearResult();
  }
  function spin() {
    if(suspended||busy.current||!valid)return;
    busy.current=true;
    const token=++generation.current;
    const index=Math.floor(Math.random()*choices.length);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finish=()=>{if(token!==generation.current)return;setMethod("spin");setSelected(index);setSpinning(false);busy.current=false;timer.current=null;};
    setSelected(null);
    setRotation(current=>nextWheelRotation(current,index,choices.length,reduced?0:4));
    if(reduced){finish();return;}
    setSpinning(true);
    timer.current=window.setTimeout(finish,wheelDuration);
  }
  function choose(index){if(suspended||busy.current||!valid)return;setSelected(index);setMethod("direct");setRotation(current=>nextWheelRotation(current,index,choices.length,0));}
  return (
    <div className="af-choice-wheel">
      <div className="af-wheel-layout">
        <div className="af-wheel-stage" aria-hidden="true">
          <div className="af-wheel-pointer"/>
          <div className="af-wheel-disk">
          <div className={"af-wheel-rotor"+(spinning?" is-spinning":"")} style={{transform:"rotate("+rotation+"deg)","--af-spin-duration":wheelDuration+"ms"}}>
            <svg viewBox="0 0 320 320" className="af-wheel-svg" xmlns="http://www.w3.org/2000/svg">
              <circle cx="160" cy="160" r="154" fill="#172d43"/>
              {choices.map((choice,index)=>{
                const [x,y]=wheelPoint((index+.5)*360/choices.length,99);
                const color=wheelColors[index];
                const ink=index===2||index===7?"#17212e":"#ffffff";
                const lines=wheelLabelLines(choice.label||"Choice "+(index+1),choices.length>6?9:11);
                return <g key={choice.id}>
                  <path d={wheelSector(index,choices.length)} fill={color} stroke="#fff" strokeWidth="1.8"/>
                  <circle cx={x} cy={y-16} r="10" fill={ink} fillOpacity=".2"/>
                  <text x={x} y={y-12} fill={ink} textAnchor="middle" fontSize="10" fontWeight="750">{index+1}</text>
                  <text x={x} y={y+2} textAnchor="middle" fill={ink} fontSize={choices.length>6?"11":"13"} fontWeight="750">
                    {lines.map((line,i)=><tspan key={i} x={x} dy={i?13:0}>{line}</tspan>)}
                  </text>
                </g>;
              })}
              <circle cx="160" cy="160" r="27" fill="#fff" stroke="#172d43" strokeWidth="5"/>
              <path d="M160 143 L164 155 L177 160 L164 165 L160 177 L156 165 L143 160 L156 155 Z" fill="#172d43"/>
            </svg>
          </div>
          </div>
        </div>
        <div className="af-wheel-controls">
          <p className="af-wheel-caption">{choices.length} equal chances</p>
          <div className="af-wheel-result" role="status" aria-live="polite">
            <span>{spinning?"Picking a choice…":result?(method==="direct"?"You chose":"Your choice"):"Ready to spin"}</span>
            <strong data-wheel-result-index={result?selected:undefined}>{result?result.label:"What will you pick?"}</strong>
            <p>{result?"You can use this idea or choose something else.":"Spin for a random idea or choose one below."}</p>
          </div>
          <button type="button" ref={spinButton} className="primary-wide-button af-wheel-spin" disabled={suspended||spinning||!valid} onClick={spin}>{spinning?"Spinning…":"Spin the wheel"}</button>
          {spinning?<button type="button" className="secondary-button" onClick={()=>{recoverFocus.current=true;cancelSpin();setSpinning(false);clearResult();}}>Stop spin</button>:null}
          {!valid?<p className="field-help">Give every choice a name before spinning.</p>:null}
          <ol className="af-wheel-legend" aria-label="Wheel choices">
            {choices.map((choice,index)=><li key={choice.id}><span style={{background:wheelColors[index],color:index===2||index===7?"#17212e":"#fff"}}>{index+1}</span><button type="button" className="af-wheel-direct-choice" disabled={suspended||spinning||!valid} onClick={()=>choose(index)} aria-label={"Choose "+(choice.label||"unnamed choice")}>{visuals&&wheelChoiceArt(choice.label)?<MemberIllustration name={wheelChoiceArt(choice.label)}/>:null}<span>{choice.label||"Unnamed choice"}</span></button></li>)}
          </ol>
        </div>
      </div>
      <details className="af-wheel-editor">
        <summary>Edit choices</summary>
        <div className="af-wheel-editor-body">
          <p>Use 2 to 8 choices. Each has the same chance of being picked.</p>
          {choices.map((choice,index)=><div className="af-wheel-edit-row" key={choice.id}>
            <label><span>Choice {index+1}</span><input value={choice.label} maxLength={32} onChange={event=>editChoice(choice.id,event.target.value)} disabled={spinning}/></label>
            <button type="button" className="secondary-button" disabled={spinning||choices.length<=2} aria-label={"Remove choice "+(index+1)} onClick={()=>{setChoices(current=>current.filter(item=>item.id!==choice.id));clearResult();}}>Remove</button>
          </div>)}
          <div className="row-actions">
            <button type="button" className="secondary-button" disabled={spinning||choices.length>=8} onClick={()=>{const id=nextId.current++;setChoices(current=>[...current,{id,label:"New choice"}]);clearResult();}}>Add choice</button>
            <button type="button" className="secondary-button" disabled={spinning} onClick={()=>{setChoices(freshChoices());nextId.current=initialWheelLabels.length+1;clearResult();}}>Reset choices</button>
          </div>
        </div>
      </details>
    </div>
  );
}
