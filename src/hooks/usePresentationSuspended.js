/** Hidden native disclosures and document visibility suspend transient activity
 * effects. Explicit route suspension remains authoritative; reopening never restarts an effect. */
import {useEffect,useState} from "react";

import {isPresentationHidden} from "../utils/presentationVisibility.js";

/** Subscribe to native disclosure and page visibility events, not a polling timer.
 * The element remains mounted while a disclosure is closed. */
export function usePresentationSuspended(ref,explicit=false,scope=true){
 const [hidden,setHidden]=useState(false);
 useEffect(()=>{
  const element=ref.current;
  if(!element)return;
  const update=()=>setHidden(isPresentationHidden(element));
  const disclosures=[];
  for(let parent=element.parentElement;parent;parent=parent.parentElement){
   if(parent.tagName==="DETAILS"){disclosures.push(parent);parent.addEventListener("toggle",update);}
  }
  const doc=element.ownerDocument;
  doc?.addEventListener("visibilitychange",update);
  update();
  return ()=>{
   for(const disclosure of disclosures)disclosure.removeEventListener("toggle",update);
   doc?.removeEventListener("visibilitychange",update);
  };
 },[ref,explicit,scope]);
 return explicit||hidden;
}
