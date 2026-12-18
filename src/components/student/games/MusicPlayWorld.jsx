/** Web Audio is optional; the visual note sequence works without it. */
import {useEffect,useRef,useState} from "react";
import {Tile} from "./PlayWorldControls.jsx";
import {notes,addNote} from "../../../utils/extraPlayWorlds.js";

/** Original note-making, muted by default. Recent notes are bounded and never saved. */
export function Music({visuals,suspended=false}){
 const [sequence,setSequence]=useState([]),[sound,setSound]=useState(false),[status,setStatus]=useState("Tap a note"),ctx=useRef(null),nodes=useRef(new Set());
 // Disconnect and close only the context owned by this component. Reset the ref for StrictMode cleanup.
 useEffect(()=>()=>{
  for(const node of nodes.current){try{node.stop();}catch{ /* Already ended. */ }}
  nodes.current.clear();
  const context=ctx.current;ctx.current=null;
  context?.close().catch(()=>{});
 },[]);
 useEffect(()=>{if(suspended){for(const node of nodes.current){try{node.stop();}catch{}}nodes.current.clear();setSound(false);}},[suspended]);
 /** Start at most four short tones, and only in response to an explicit member tap. */
 function play(id){if(suspended)return;setSequence(s=>addNote(s,id));setStatus("Note "+id);if(!sound||nodes.current.size>=4)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){setStatus("Sound unavailable. Keep playing.");return;}const c=ctx.current??(ctx.current=new Audio());c.resume().catch(()=>{});const o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=notes.find(n=>n.id===id).hz;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.045,c.currentTime+.025);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.25);o.connect(g).connect(c.destination);nodes.current.add(o);o.onended=()=>{nodes.current.delete(o);o.disconnect();g.disconnect();};o.start();o.stop(c.currentTime+.28);}catch{setStatus("Sound unavailable. Keep playing.");}}
 return <div className="af-world-game af-music"><button type="button" aria-pressed={sound} disabled={suspended} onClick={()=>{if(sound){for(const node of nodes.current){try{node.stop();}catch{}}}setSound(v=>!v);}}>{sound?"Sound on":"Sound off"}</button><div className="af-world-tiles af-note-keys">{notes.map(n=><Tile key={n.id} id="music" label={n.id} visuals={visuals} onClick={()=>play(n.id)}/>)}</div><p role="status">{status}</p><div className="af-note-sequence" aria-label="Recent notes">{sequence.map((v,i)=><span key={i}>{v}</span>)}</div><button type="button" onClick={()=>{setSequence([]);setStatus("Tap a note");}}>Clear notes</button></div>;}
