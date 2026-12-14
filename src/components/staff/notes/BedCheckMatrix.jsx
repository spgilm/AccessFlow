/** Keyboard-navigable overnight matrix. Selection and focus do not record status; auto-advance waits for the newly saved entry in props. */
import {useState,useEffect,useRef} from "react";
import {nightTimeLabel,currentCheck,carriedCheck,matrixNeighbor,nextOutstandingCheck,matchesBedCheckFilter} from "../../../utils/unitBedChecks.js";
import {CheckCell} from "./BedCheckCell.jsx";
import {shortStatus} from "./bedCheckLabels.js";

/** Render filtered scheduled cells and an optional editor. Focus navigation never records; advance only after the saved entry is observed in props. */
export function NightMatrix({chart,now,date,staff,onRecord,filter}){
 const [selection,setSelection]=useState(null),[advance,setAdvance]=useState(false),[recordedId,setRecordedId]=useState(null);
 const editor=useRef(null),trigger=useRef(null),restoreFrame=useRef(null);
 const active=selection?chart.rows.find(([t])=>t===selection.slot)?.[1].find(m=>m.memberId===selection.memberId):null;
 useEffect(()=>{if(active)editor.current?.focus();},[selection]);
 useEffect(()=>()=>{if(restoreFrame.current!==null)cancelAnimationFrame(restoreFrame.current);},[]);
 // Close the editor and restore focus to the originating control or matrix region.
 function close(){setSelection(null);const button=trigger.current;restoreFrame.current=requestAnimationFrame(()=>{restoreFrame.current=null;if(button?.isConnected)button.focus();else matrix.current?.focus();});}
 const matrix=useRef(null);
 const nextDue=active&&filter!=="recorded"?nextOutstandingCheck(chart,active,now):null;
 // Locate the next eligible scheduled cell and open it without recording.
 function nextEditor(){if(!nextDue)return;const button=[...matrix.current.querySelectorAll(".af-night-matrix-box")].find(b=>b.dataset.member===nextDue.memberId&&Number(b.dataset.slot)===nextDue.slot);if(button){trigger.current=button;setSelection({memberId:nextDue.memberId,slot:nextDue.slot});}}
 useEffect(()=>{
  if(!recordedId||!active||!active.night.entries.some(e=>e.id===recordedId))return;
  setRecordedId(null);
  if(advance){if(nextDue)nextEditor();else close();}
 },[recordedId,active,advance,nextDue]);
 // Delegate recording and retain its ID until committed props confirm the write.
 function recordAndAdvance(memberId,date,input){onRecord(memberId,date,input);if(advance&&filter!=="recorded")setRecordedId(input.id);}
 // Handle unmodified matrix navigation keys using actual rendered cells; move focus only.
 function navigate(e){
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const current=e.target.closest(".af-night-matrix-box");if(!current)return;
  const cells=[...e.currentTarget.querySelectorAll(".af-night-matrix-box")].map(button=>({row:button.closest("tr").rowIndex,column:button.closest("td").cellIndex,button}));
  const cell=cells.find(c=>c.button===current),next=matrixNeighbor(cells,cell,e.key);
  e.preventDefault();next?.button.focus();
 }
 // Cancel pending focus restoration and select the requested member/slot.
 function open(e,memberId,slot){if(restoreFrame.current!==null){cancelAnimationFrame(restoreFrame.current);restoreFrame.current=null;}trigger.current=e.currentTarget;setSelection({memberId,slot});}
 return <section className="af-night-matrix-panel" aria-label="Compact overnight matrix">
  <p className="field-help">Choose a cell to review or correct. Suggested statuses are not recorded. Scroll for more times and members.</p><details className="af-matrix-keyboard-help"><summary>Keyboard and navigation help</summary><p>Arrow keys move between scheduled boxes; Home and End move within a row. Enter opens a check. Moving focus never records an observation.</p></details>
  <label className="checkbox-row af-night-auto-advance"><input type="checkbox" checked={advance} disabled={filter==="recorded"} onChange={e=>setAdvance(e.target.checked)}/> Open next outstanding editor after recording</label>
  <div className="af-night-matrix-scroll" ref={matrix} tabIndex={0} role="region" aria-label="Scrollable overnight chart">
   <table className="af-night-matrix" onKeyDown={navigate}><caption className="sr-only">Overnight checks by time and member</caption><thead><tr><th scope="col">Time</th>{chart.members.map(m=><th scope="col" key={m.memberId}>{m.name}<small>{m.night.interval} min</small></th>)}</tr></thead>
    <tbody>{chart.rows.map(([slot,members])=>{
     const matching=m=>matchesBedCheckFilter(m.night,slot,filter,now);
     if(!members.some(matching))return null;
     const label=nightTimeLabel(slot,members[0].night.zone);
     return <tr key={slot}><th scope="row">{label}</th>{chart.members.map(m=>{
      const member=members.find(x=>x.memberId===m.memberId);
      if(!member)return <td key={m.memberId}><span className="af-night-na">Not scheduled</span></td>;
      if(!matching(member))return <td key={m.memberId}>—</td>;
      const entry=currentCheck(member.night,slot),carry=carriedCheck(member.night,slot),state=entry?.status??carry?.status??(slot<=now?"pending":"upcoming");
      const type=entry?"Recorded":carry?.loaRange?"Reported range":carry?"Suggested":slot<=now?"Due":"Upcoming";
      return <td key={m.memberId}><button type="button" className="af-night-matrix-box" data-member={m.memberId} data-slot={slot} data-status={state} data-entry-type={type} aria-label={m.name+" "+label+": "+(shortStatus[state]??type)+"; "+type} aria-pressed={selection?.memberId===m.memberId&&selection?.slot===slot} onClick={e=>open(e,m.memberId,slot)}><strong>{shortStatus[state]??type}</strong><small>{type}</small></button></td>;
     })}</tr>;
    })}</tbody></table>
  </div>
  {active?<section className="af-night-matrix-editor" ref={editor} tabIndex={-1} aria-label="Selected check editor" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();close();}}}><div className="section-heading-row"><h3>Selected check</h3><button type="button" className="secondary-button" onClick={close}>Close check editor</button>{nextDue&&filter!=="recorded"?<button type="button" className="secondary-button" onClick={nextEditor}>Open next outstanding check</button>:null}</div><CheckCell key={active.memberId+"-"+active.slot} member={active} date={date} staff={staff} now={now} onRecord={recordAndAdvance}/></section>:null}
 </section>;
}
