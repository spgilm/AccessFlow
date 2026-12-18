/** Print exactly the current report text, without changing records or saving a review. */
import {useEffect,useState} from "react";
import {flushSync} from "react-dom";
export default function PrintTextReport({text,label}){
 const [snapshot,setSnapshot]=useState(null);
 useEffect(()=>{
  const reset=()=>setSnapshot(null);
  window.addEventListener("afterprint",reset);
  return ()=>window.removeEventListener("afterprint",reset);
 },[]);
 function print(){
  flushSync(()=>setSnapshot(text));
  try{window.print();}catch{setSnapshot(null);}
 }
 return <><button type="button" className="secondary-button" onClick={print}>{label}</button>{snapshot!==null?<pre hidden className="af-care-print-target af-text-report-print">{snapshot}</pre>:null}</>;
}
