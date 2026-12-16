/** Browser dwell lifecycle for hover-to-highlight. Cancels on leaving a choice,
 * pointer activity, blur, scroll, visibility, preference changes and unmount.
 * No clinical event or support request is emitted by this hook.
 */
import {useCallback,useEffect,useRef} from "react";
import {canArmDwell,createDwellController} from "../utils/dwellSelection.js";
export function useDwellHighlight(delay,onHighlight){
 const controller=useRef(null);
 if(controller.current===null)controller.current=createDwellController((cb,ms)=>window.setTimeout(cb,ms),id=>window.clearTimeout(id));
 const clear=useCallback(()=>controller.current.clear(),[]);
 useEffect(()=>{
  window.addEventListener("blur",clear);
  window.addEventListener("scroll",clear,true);
  document.addEventListener("visibilitychange",clear);
  return ()=>{
   clear();
   window.removeEventListener("blur",clear);
   window.removeEventListener("scroll",clear,true);
   document.removeEventListener("visibilitychange",clear);
  };
 },[clear,delay]);
 function arm(event,index){
  clear();
  if(!canArmDwell(delay,event.pointerType,event.buttons))return;
  const target=event.currentTarget;
  controller.current.arm(delay,()=>{
   if(target.isConnected&&target.getClientRects().length&&document.visibilityState==="visible")onHighlight(index);
  });
 }
 return {arm,clear};
}
