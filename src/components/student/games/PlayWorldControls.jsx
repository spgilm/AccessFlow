/** Shared picture-first controls for optional play. No storage or clinical callbacks. */
import {useEffect,useRef,useState} from "react";
import {practiceTopicPage} from "../../../utils/memberPractice.js";
import MemberIllustration from "../MemberIllustration.jsx";

const labels={cheese:"Cheese",tomato:"Tomato",mushroom:"Mushroom",pepper:"Pepper",sofa:"Sofa",lamp:"Lamp",plant:"Plant",book:"Books",cup:"Drink",bread:"Toast",food:"Fruit",star:"Star",heart:"Heart",circle:"Circle",blue:"Blue",pink:"Pink",green:"Green",yellow:"Yellow"};
/** Resolve a short visible label; unknown IDs remain readable. */
export const title=id=>labels[id]??id;
/** Reuse the flower illustration for the room plant. */
const art=id=>id==="plant"?"sunflower":id;
/** Optional decorative art; meaningful labels remain on native controls. */
export function Pic({id,visuals}){
 return visuals?<MemberIllustration name={art(id)}/>:null;}
/** Native choice button: never substitute a clickable SVG or div. */
export function Tile({id,label,visuals,onClick,pressed,disabled,ariaLabel}){
 return <button type="button" onClick={onClick} aria-label={ariaLabel??label} aria-pressed={pressed} disabled={disabled}><Pic id={id} visuals={visuals}/><span>{label}</span></button>;}
/** Page only when reduced-choice mode is enabled; all options remain available. */
export function Options({items,reduced,render}){
 const [page,setPage]=useState(0);
 const view=practiceTopicPage(items,reduced,page);
 return <><div className="af-world-tiles">{view.items.map(render)}</div>{view.pageCount>1?<div className="af-choice-pagination"><p role="status">Choices {view.page+1} of {view.pageCount}</p><div className="af-world-actions"><button type="button" onClick={()=>setPage((view.page+view.pageCount-1)%view.pageCount)}>Previous choices</button><button type="button" onClick={()=>setPage((view.page+1)%view.pageCount)}>More choices</button></div></div>:null}</>;}

/** Read only an explicitly requested fictional prompt, with an on-device voice.
 * Cancel owned speech when a prompt changes, the panel closes, or the component unmounts.
 */
export function ReadPlayPrompt({prompt,active=true}){
 const utteranceRef=useRef(null),[status,setStatus]=useState("");
 function cancelOwned(){
  if(utteranceRef.current){utteranceRef.current=null;window.speechSynthesis?.cancel();}
 }
 useEffect(()=>{setStatus("");return cancelOwned;},[prompt,active]);
 function read(){
  if(!active||!prompt)return;
  const engine=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;
  const voice=engine?.getVoices().find(v=>v.localService&&/^en(?:-|$)/i.test(v.lang));
  if(!engine||!Utterance||!voice){setStatus("On-device reading is unavailable.");return;}
  cancelOwned();
  const speech=new Utterance(prompt);speech.voice=voice;speech.rate=0.85;
  utteranceRef.current=speech;
  speech.onend=()=>{if(utteranceRef.current===speech){utteranceRef.current=null;setStatus("");}};
  speech.onerror=()=>{if(utteranceRef.current===speech){utteranceRef.current=null;setStatus("Reading stopped.");}};
  engine.speak(speech);setStatus("Reading.");
 }
 return <div className="af-play-speech"><div className="af-world-actions"><button type="button" onClick={read}>Read instructions</button><button type="button" onClick={()=>{cancelOwned();setStatus("");}}>Stop reading</button></div><p aria-live="polite">{status}</p></div>;
}

/** Optional manual turn sharing on the same device. Nobody is forced to alternate or finish. */
export function PlayTogetherControls(){
 const [turn,setTurn]=useState(0);
 return <details className="af-scene-options af-share-turns"><summary>Play together</summary>
 <div className="af-world-game"><p>Share this activity with someone nearby, or play alone.</p>
 <p aria-live="polite">Turn {turn+1}. Pass whenever you want.</p>
 <div className="af-world-actions"><button type="button" onClick={()=>setTurn(v=>1-v)}>Pass turn</button><button type="button" onClick={()=>setTurn(0)}>Start turns over</button></div></div></details>;
}
