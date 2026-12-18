/** Fictional everyday-life play. No real transactions, location lookup or progress records. */
import {useReducer,useState} from "react";
import {Pic,Tile,Options,title} from "./PlayWorldControls.jsx";
import {PetScene,TravelScene} from "./PlayScenes.jsx";
import {petCoats} from "../../../utils/playScene.js";
import {petAction,stops,busAction,cafeItems,initialCafe,cafeAction} from "../../../utils/extraPlayWorlds.js";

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
 return <div className="af-world-game af-cafe"><div className="af-world-stage"><Pic id="cup" visuals={visuals}/><p role="status">{s.served?"Order served!":s.order.length?"On the tray":"What shall we serve?"}</p><div className="af-cafe-tray">{s.order.map((v,i)=><span key={i}><Pic id={v} visuals={visuals}/>{title(v)}</span>)}</div></div>{!s.served?<><Options items={cafeItems} reduced={reduced} render={v=><Tile key={v} id={v} label={title(v)} visuals={visuals} disabled={s.order.length>=4} onClick={()=>d({type:"add",id:v})}/>}/><div className="af-world-actions"><Tile id="yes" label="Serve" visuals={visuals} disabled={!s.order.length} onClick={()=>d({type:"serve"})}/><Tile id="undo" label="Undo" visuals={visuals} disabled={!s.order.length} onClick={()=>d({type:"undo"})}/></div></>:null}<button type="button" data-focus-recovery-target onClick={()=>d({type:"reset"})}>New order</button></div>;
}

/** Visit fictional places and choose a local activity; no real-world travel or record creation. */
export function Town({visuals,reduced}){
 const [stop,setStop]=useState(stops[0]);const activities={home:[["Read","book"],["Rest","calm"]],library:[["Choose a book","book"],["Look at pictures","mosaic"]],park:[["Walk","shoe"],["Sit","sofa"]],shop:[["Look around","shopping"],["Choose food","food"]],cafe:[["Say hello","talk"],["Choose a drink","cup"]]};const [activity,setActivity]=useState("");
 return <div className="af-world-game af-town"><div className="af-world-stage">{visuals?<TravelScene stop={stop} activity={activity}/>:null}<h4>{stop.label}</h4><p role="status">{activity||"Where shall we go?"}</p></div><Options items={stops} reduced={reduced} render={v=><Tile key={v.id} id={v.art} label={v.label} visuals={visuals} pressed={stop.id===v.id} onClick={()=>{setStop(v);setActivity("");}}/>}/><div className="af-world-actions">{activities[stop.id].map(([a,art])=><Tile key={a} id={art} label={a} visuals={visuals} pressed={activity===a} onClick={()=>setActivity(a)}/>)}<Tile id="undo" label="Clear activity" visuals={visuals} onClick={()=>setActivity("")}/></div></div>;
}
