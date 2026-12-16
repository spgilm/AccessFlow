/** Optional interactive laundry rehearsal. Members choose which item and when to
 * move it, can reverse a move, restart, or leave using the world hub's Back control.
 */
import {useReducer,useState} from "react";
import {Tile,Pic,Options} from "./PlayWorldControls.jsx";
import {initialLaundry,laundryAction,laundryItems,laundryStages} from "../../../utils/laundryPlay.js";

export default function LaundryWorld({visuals,reduced}){
 const [state,dispatch]=useReducer(laundryAction,undefined,initialLaundry);
 const [selected,setSelected]=useState("shirt");
 const index=laundryItems.findIndex(item=>item.id===selected),item=laundryItems[index],stage=state.positions[index];
 const forward=["Put in basket","Pretend wash","Put away","Put away"][stage];
 return <div className="af-world-game af-laundry">
   <div className="af-world-stage">
     <Pic id="laundry" visuals={visuals}/>
     <h4>Laundry room</h4>
     <p>Choose clothes. Move them when you want.</p>
     <p role="status">{item.label}: {laundryStages[stage]}</p>
   </div>
   <Options items={laundryItems} reduced={reduced} render={entry=><button type="button" key={entry.id} aria-pressed={entry.id===selected} onClick={()=>setSelected(entry.id)}>
     {visuals?<span aria-hidden="true">{entry.symbol}</span>:null}
     <span>{entry.label}</span>
     <small>{laundryStages[state.positions[laundryItems.indexOf(entry)]]}</small>
   </button>}/>
   <div className="af-world-actions">
     <Tile id="laundry" visuals={visuals} label={forward} disabled={stage===3} onClick={()=>dispatch({type:"next",id:selected})}/>
     <Tile id="undo" visuals={visuals} label="Move back" disabled={stage===0} onClick={()=>dispatch({type:"back",id:selected})}/>
     <Tile id="undo" visuals={visuals} label="Undo last move" disabled={!state.past.length} onClick={()=>dispatch({type:"undo"})}/>
     <Tile id="clear" visuals={visuals} label="Start over" onClick={()=>dispatch({type:"reset"})}/>
   </div>
   <p className="field-help">Just pretend. You can stop at any time.</p>
 </div>;
}
