/** Pure member support messages. No implicit observations, consent or readiness. */
const options=Object.freeze({break:Object.freeze({type:"break-request",label:"I need a break"}),private:Object.freeze({type:"regulation-pathway",label:"I prefer not to share how I feel"}),time:Object.freeze({type:"regulation-pathway",label:"I need more time"})});
/** Build a message only for a known explicit action; never retain earlier feeling or need fields. */
export function voluntarySupportEvent(action){
 const item=Object.hasOwn(options,action)?options[action]:null;
 return item?{...item,activityId:null,activityLabel:null}:null;
}
/** Select supported scan timing; reduced motion requires manual stepping, not auto scanning. */
export function scannerCanAutoAdvance(isScanning,reduceMotion){return Boolean(isScanning&&!reduceMotion);}
