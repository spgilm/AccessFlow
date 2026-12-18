/** Pure optional countdown state. No clock, storage, audio, clinical events or effects.
 * Duration is rounded to a whole second; malformed, zero or negative values disable the timer.
 */
export function timerDurationSeconds(minutes){
 const seconds=Number(minutes||0)*60;
 return Number.isSafeInteger(Math.round(seconds))&&seconds>0?Math.max(1,Math.round(seconds)):0;
}
/** Initialize a stopped countdown, including the disabled zero-duration state. */
export function initialTimerState(seconds){
 return {duration:seconds,remaining:seconds,running:false};
}
/** Explicit commands and one-second ticks. A tick cannot advance a paused timer.
 * Keep transitions pure so React can replay them without scheduling nested updates.
 */
export function timerTransition(state,action){
 switch(action.type){
  case "reset":return initialTimerState(action.duration);
  case "restart":return state.duration>0?{...state,remaining:state.duration,running:true}:state;
  case "pause":return state.running?{...state,running:false}:state;
  case "toggle":
   if(!state.duration)return state;
   if(state.running)return {...state,running:false};
   return {...state,remaining:state.remaining||state.duration,running:true};
  case "tick":{
   if(!state.running||state.remaining<=0)return state;
   const remaining=state.remaining-1;
   return {...state,remaining,running:remaining>0};
  }
  default:return state;
 }
}
/** Visible and accessible action labels share the same state interpretation. */
export function timerActionLabel(state){
 if(state.running)return "Pause";
 if(state.remaining===0&&state.duration>0)return "Restart";
 if(state.remaining<state.duration)return "Resume";
 return "Start";
}
/** Format normalized whole seconds as minutes:seconds. */
export function formatTimerSeconds(seconds){
 return Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
}
