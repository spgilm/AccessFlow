/** One browser speech queue, multiple UI owners. A stale component cleanup or
 * callback must never cancel or report status for a newer utterance. No speech is stored. */
export function createSpeechController(getEngine){
 let active=null;
 function stop(owner){
  if(!active||active.owner!==owner)return false;
  const previous=active;active=null;
  try{previous.engine.cancel();}catch{/* unavailable browser speech */}
  return true;
 }
 function speak(owner,text,{rate=.9,onStatus=()=>{}}={}){
  if(!text)return false;
  let engine,utterance;
  try{
   const api=getEngine();
   if(!api?.engine||typeof api.Utterance!=="function")return false;
   engine=api.engine;utterance=new api.Utterance(text);utterance.rate=rate;
  }catch{return false;}
  if(active){
   const previous=active;stop(previous.owner);
   previous.onStatus("interrupted");
  }
  const item={owner,engine,utterance,onStatus};
  active=item;
  const finish=status=>{
   if(active!==item)return;
   active=null;onStatus(status);
  };
  utterance.onend=()=>finish("finished");
  utterance.onerror=()=>finish("error");
  try{
   onStatus("reading");
   engine.speak(utterance);
   return true;
  }catch{finish("error");return false;}
 }
 return {speak,stop};
}
export const memberSpeech=createSpeechController(()=>({engine:globalThis.speechSynthesis,Utterance:globalThis.SpeechSynthesisUtterance}));
export const feedbackSpeechOwner=Symbol("member feedback");
