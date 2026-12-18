/** Optional prompt reading. Only explicit activation speaks; changing prompt,
 * closing a disclosure, switching routes or opening settings cancels this owner. */
import {useEffect,useRef,useState} from "react";
import {memberSpeech} from "../../../utils/memberSpeech.js";
import {isPresentationHidden} from "../../../utils/presentationVisibility.js";
import {usePresentationSuspended} from "../../../hooks/usePresentationSuspended.js";
export default function PracticeSpeechControls({text,suspended=false}){
 const root=useRef(null),owner=useRef(Symbol("practice prompt"));
 const blocked=usePresentationSuspended(root,suspended);
 const [status,setStatus]=useState("");
 useEffect(()=>{
  setStatus("");
  return ()=>{memberSpeech.stop(owner.current);};
 },[text,blocked]);
 function read(){
  if(blocked||isPresentationHidden(root.current))return;
  const labels={reading:"Reading prompt.",finished:"Finished reading.",interrupted:"Reading interrupted.",error:"Could not read the prompt."};
  if(!memberSpeech.speak(owner.current,text,{onStatus:value=>setStatus(labels[value])}))
   setStatus("Spoken prompts are unavailable.");
 }
 return <div className="af-step-speech af-practice-speech" ref={root}>
  <button type="button" data-explicit-speech disabled={blocked} onClick={read}>Read prompt</button>
  <button type="button" data-explicit-speech disabled={blocked} onClick={()=>{memberSpeech.stop(owner.current);setStatus("Reading stopped.");}}>Stop reading</button>
  <span role="status">{status}</span>
 </div>;
}
