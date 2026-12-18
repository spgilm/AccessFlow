/** Optional local countdown. Owns the interval lifecycle, while pure transitions
 * live in timerState. Expiration never completes an activity or records support.
 */
import {usePresentationSuspended} from "../../hooks/usePresentationSuspended.js";
import {isPresentationHidden} from "../../utils/presentationVisibility.js";
import {useEffect,useReducer,useRef} from "react";
import {formatTimerSeconds,initialTimerState,timerActionLabel,timerDurationSeconds,timerTransition} from "../../utils/timerState.js";

/** The optional startSignal restarts only on change, not on initial mount. */
export default function TimerButton({minutes,label="Timer",startSignal=0,suspended=false}){
 const button=useRef(null);
 const totalSeconds=timerDurationSeconds(minutes);
 const pausedByContext=usePresentationSuspended(button,suspended,Boolean(totalSeconds));
 const [state,dispatch]=useReducer(timerTransition,totalSeconds,initialTimerState);
 const previousStartSignalRef=useRef(startSignal);

 useEffect(()=>{dispatch({type:"reset",duration:totalSeconds});},[totalSeconds]);
 useEffect(()=>{
  if(previousStartSignalRef.current===startSignal)return;
  previousStartSignalRef.current=startSignal;
  if(totalSeconds&&!pausedByContext&&!isPresentationHidden(button.current))dispatch({type:"restart"});
 },[startSignal,totalSeconds,pausedByContext]);
 useEffect(()=>{if(pausedByContext)dispatch({type:"pause"});},[pausedByContext]);

 // One interval per running period; ticking does not tear it down and recreate it.
 useEffect(()=>{
  if(!state.running||pausedByContext)return undefined;
  const id=window.setInterval(()=>dispatch({type:isPresentationHidden(button.current)?"pause":"tick"}),1000);
  return ()=>window.clearInterval(id);
 },[state.running,totalSeconds,pausedByContext]);

 if(!totalSeconds)return null;
 const action=timerActionLabel(state);
 const remaining=formatTimerSeconds(state.remaining);
 return (
  <button ref={button} type="button" className={`timer-button ${state.running?"is-running":""}`}
   disabled={pausedByContext} onClick={()=>{if(!pausedByContext&&!isPresentationHidden(button.current))dispatch({type:"toggle"});}}
   aria-label={`${label} timer ${remaining}. ${action}`}>
   <span aria-hidden="true">⏱️</span>
   <span>{remaining} {action}</span>
  </button>
 );
}
