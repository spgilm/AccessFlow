/** Fictional everyday-life play. No real transactions, location lookup or progress records. */
import {useEffect,useReducer,useRef,useState} from "react";
import {Pic,Tile,Options,title,ReadPlayPrompt} from "./PlayWorldControls.jsx";
import {PetScene,TravelScene} from "./PlayScenes.jsx";
import {petCoats} from "../../../utils/playScene.js";
import {petAction,stops,busAction,cafeItems,initialCafe,cafeAction,visitScenarios,initialVisit,visitAction,visitMessage,visitFollowups,visitNextPlaces} from "../../../utils/extraPlayWorlds.js";

/** Only a member action changes the cat. No hunger, decay, notifications or time-based penalties. */
export function Pet({visuals,reduced}){
 const [s,d]=useReducer(petAction,{last:null,count:0}),[coat,setCoat]=useState("ginger");const messages={feed:"Crunch!",play:"Pounce!",rest:"Cozy nap.",pet:"Purr!"};
 return <div className="af-world-game af-pet"><div className="af-world-stage">{visuals?<PetScene coat={coat} action={s.last}/>:null}<p role="status">{messages[s.last]??"Hello, friend!"}</p></div><div className="af-world-tiles">{[["feed","food","Feed"],["play","play","Play"],["rest","calm","Rest"],["pet","heart","Pet"]].map(([id,art,label])=><Tile key={id} id={art} label={label} visuals={visuals} onClick={()=>d(id)}/>)}</div><details className="af-scene-options"><summary>Choose a cat</summary><Options items={petCoats} reduced={reduced} render={c=><button key={c.id} type="button" aria-pressed={coat===c.id} onClick={()=>setCoat(c.id)}>{visuals?<span className="af-scene-swatch" style={{background:c.fill}} aria-hidden="true"/>:null}{c.label}</button>}/></details></div>;
}

/** Cycle through fictional destinations in either direction; no real navigation or location data. */
export function Bus({visuals}){
 const [s,d]=useReducer(busAction,0),stop=stops[s];
 return <div className="af-world-game af-bus"><div className="af-world-stage">{visuals?<TravelScene stop={stop} bus/>:null}<h4 role="status">{stop.label}</h4></div><div className="af-world-actions"><Tile id="undo" label="Previous stop" visuals={visuals} onClick={()=>d("back")}/><Tile id="bus" label="Next stop" visuals={visuals} onClick={()=>d("next")}/></div><button type="button" onClick={()=>d("reset")}>Go home</button></div>;
}

/** Build a bounded fictional order; serve or undo without payment or assessment. */
export function Cafe({visuals,reduced}){
 const [s,d]=useReducer(cafeAction,undefined,initialCafe);
 return <div className="af-world-game af-cafe"><div className="af-world-stage"><Pic id="cup" visuals={visuals}/><p role="status">{s.served?"Order served!":s.order.length?"On the tray":"What shall we serve?"}</p><div className="af-cafe-tray">{s.order.map((v,i)=><span key={i}><Pic id={v} visuals={visuals}/>{title(v)}</span>)}</div></div>{!s.served?<><Options items={cafeItems} reduced={reduced} render={v=><Tile key={v} id={v} label={title(v)} visuals={visuals} disabled={s.order.length>=4} onClick={()=>d({type:"add",id:v})}/>}/><div className="af-world-actions"><Tile id="yes" label="Serve" visuals={visuals} disabled={!s.order.length} onClick={()=>d({type:"serve"})}/><Tile id="undo" label="Undo" visuals={visuals} disabled={!s.order.length} onClick={()=>d({type:"undo"})}/></div></>:null}<button type="button" onClick={()=>d({type:"reset"})}>New order</button></div>;
}

/** A self-contained visit: one scene at a time, reversible choices and no saved result. */
function TownVisit({visuals,reduced}){
 const [state,dispatch]=useReducer(visitAction,undefined,initialVisit),[open,setOpen]=useState(false);
 const heading=useRef(null),requested=useRef(false);
 const scene=visitScenarios[state.place];
 function act(action){requested.current=true;dispatch(action);}
 useEffect(()=>{if(requested.current){heading.current?.focus();requested.current=false;}},[state]);
 return <details className="af-scene-options af-town-visit" onToggle={event=>setOpen(event.currentTarget.open)}>
  <summary>Try a visit</summary>
  <div className="af-world-game" data-visit-phase={state.phase}>
   <h4 ref={heading} tabIndex={-1}>{state.place?stops.find(stop=>stop.id===state.place)?.label:"Choose a place"}</h4>
   {visuals&&state.place?<TravelScene stop={stops.find(stop=>stop.id===state.place)}/>:null}
   <p role="status">{visitMessage(state)}</p>
   <ReadPlayPrompt prompt={visitMessage(state)} active={open}/>
   {state.phase==="choose"?<Options items={stops.filter(stop=>Object.hasOwn(visitScenarios,stop.id))} reduced={reduced} render={stop=><Tile key={stop.id} id={stop.art} label={stop.label} visuals={visuals} onClick={()=>act({type:"start",place:stop.id})}/>}/>:null}
   {state.phase==="arrive"?<><div className="af-world-tiles">{scene.choices.map(choice=><Tile key={choice.id} id={choice.art} label={choice.label} visuals={visuals} onClick={()=>act({type:"choose",id:choice.id})}/>)}</div><button type="button" onClick={()=>act({type:"help"})}>Ask for help</button></>:null}
   {state.phase==="response"?<div className="af-world-tiles" role="group" aria-label="Optional next activity">{visitFollowups[state.place].map(choice=><Tile key={choice.id} id={choice.art} label={choice.label} visuals={visuals} onClick={()=>act({type:"followup",id:choice.id})}/>)}</div>:null}
   {state.phase==="response"||state.phase==="pause"||state.phase==="followup"?<button type="button" onClick={()=>act({type:"back"})}>Go back to choices</button>:null}
   {state.place&&state.phase!=="finished"?<div className="af-world-actions">{state.phase!=="pause"?<Tile id="pause" label="Take a break" visuals={visuals} onClick={()=>act({type:"pause"})}/>:null}<Tile id="home" label="Leave visit" visuals={visuals} onClick={()=>act({type:"leave"})}/></div>:null}
   {state.phase==="finished"?<><button type="button" onClick={()=>act({type:"reset"})}>Choose another visit</button><div className="af-world-tiles" role="group" aria-label="Visit another place">{visitNextPlaces(state).map(stop=><Tile key={stop.id} id={stop.art} label={"Visit "+stop.label} visuals={visuals} onClick={()=>act({type:"start",place:stop.id})}/>)}</div></>:null}
  </div>
 </details>;
}

/** Visit fictional places and choose a local activity; no real-world travel or record creation. */
export function Town({visuals,reduced,initialStop}){
 const [stop,setStop]=useState(()=>stops.find(s=>s.id===initialStop)??stops[0]);const activities={home:["Read","Rest"],library:["Choose a book","Look at pictures"],park:["Walk","Sit"],shop:["Look around","Choose food"],cafe:["Say hello","Choose a drink"]};const [activity,setActivity]=useState("");const [more,setMore]=useState(false);
 const extraActivities={home:["Put things away","Listen to music"],library:["Ask for help","Find a quiet seat"],park:["Look at flowers","Take a break"],shop:["Ask where something is","Choose not to buy"],cafe:["Ask for the menu","Say no, thank you"]};
 return <div className="af-world-game af-town"><div className="af-world-stage">{visuals?<TravelScene stop={stop} activity={activity}/>:null}<h4>{stop.label}</h4><p role="status">{activity||"Where shall we go?"}</p></div><Options items={stops} reduced={reduced} render={v=><Tile key={v.id} id={v.art} label={v.label} visuals={visuals} pressed={stop.id===v.id} onClick={()=>{setStop(v);setActivity("");setMore(false);}}/>}/><div className="af-world-actions">{activities[stop.id].map(a=><button type="button" key={a} onClick={()=>setActivity(a)}>{a}</button>)}</div><button type="button" aria-expanded={more} onClick={()=>setMore(v=>!v)}>{more?"Fewer things to do":"More things to do"}</button>{more?<div className="af-world-actions" role="group" aria-label="More activities at this place">{extraActivities[stop.id].map(a=><button type="button" key={a} onClick={()=>setActivity(a)}>{a}</button>)}</div>:null}<TownVisit visuals={visuals} reduced={reduced}/></div>;
}
