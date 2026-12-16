/** Optional dwell-to-highlight support. Never activates a communication request.
 * A real native click or the explicit Select highlighted action remains necessary.
 */
export const dwellOptions=Object.freeze([
 {value:0,label:"Off"},{value:1000,label:"1 second"},{value:2000,label:"2 seconds"},{value:3000,label:"3 seconds"}
].map(Object.freeze));
/** Invalid/imported unknown values fall back to off, not automatic activation. */
export function validDwellDelay(value){return dwellOptions.some(option=>option.value===value);}
export function dwellDelay(settings){return validDwellDelay(settings?.switchDwellMs)?settings.switchDwellMs:0;}
/** Touch and pressed-pointer movement never arm dwell. */
export function canArmDwell(delay,pointerType,buttons){
 return validDwellDelay(delay)&&delay>0&&(pointerType==="mouse"||pointerType==="pen")&&buttons===0;
}
/** One pending task; cancel or rearm invalidates even an already queued callback.
 * Scheduler is injected for deterministic tests. The callback only changes highlight.
 */
export function createDwellController(schedule,cancel){
 let pending=null,revision=0;
 function clear(){
  revision++;
  if(pending!==null){cancel(pending);pending=null;}
 }
 function arm(delay,callback){
  clear();
  if(!validDwellDelay(delay)||delay===0)return;
  const token=revision;
  pending=schedule(()=>{
   if(token!==revision)return;
   pending=null;revision++;
   callback();
  },delay);
 }
 return {arm,clear};
}
