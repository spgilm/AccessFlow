/** Optional local countdown. Owns the interval lifecycle, while pure transitions
 * live in timerState. Expiration never completes an activity or records support.
 */
import {useEffect,useReducer,useRef} from "react";
import {formatTimerSeconds,initialTimerState,timerActionLabel,timerDurationSeconds,timerTransition} from "../../utils/timerState.js";

/** The optional startSignal restarts only on change, not on initial mount. */
export default function TimerButton({minutes,label="Timer",startSignal=0,suspended=false}){
 const totalSeconds=timerDurationSeconds(minutes);
 const [state,dispatch]=useReducer(timerTransition,totalSeconds,initialTimerState);
 const previousStartSignalRef=useRef(startSignal);

 useEffect(()=>{dispatch({type:"reset",duration:totalSeconds});},[totalSeconds]);
 useEffect(()=>{
  if(previousStartSignalRef.current===startSignal)return;
  previousStartSignalRef.current=startSignal;
  if(totalSeconds&&!suspended)dispatch({type:"restart"});
 },[startSignal,totalSeconds,suspended]);
 useEffect(()=>{if(suspended)dispatch({type:"pause"});},[suspended]);

 // One interval per running period; ticking does not tear it down and recreate it.
 useEffect(()=>{
  if(!state.running||suspended)return undefined;
  const id=window.setInterval(()=>dispatch({type:"tick"}),1000);
  return ()=>window.clearInterval(id);
 },[state.running,totalSeconds,suspended]);

 if(!totalSeconds)return null;
 const action=timerActionLabel(state);
 const remaining=formatTimerSeconds(state.remaining);
 return (
  <button type="button" className={`timer-button ${state.running?"is-running":""}`}
   disabled={suspended} onClick={()=>{if(!suspended)dispatch({type:"toggle"});}}
   aria-label={`${label} timer ${remaining}. ${action}`}>
   <span aria-hidden="true">⏱️</span>
   <span>{remaining} {action}</span>
  </button>
 );
}
