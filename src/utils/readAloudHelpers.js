/**
 * Read-aloud helpers.
 *
 * Keeps text-to-speech cleanup outside App.jsx. These helpers remove decorative
 * emoji/visual nodes so the browser reads meaningful labels instead of visual clutter.
 */
export function stripEmojiAndVisualNoise(text) {
  return String(text ?? "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\uFE0E\uFE0F\u200D]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getTextWithoutVisuals(element) {
  const clone = element.cloneNode(true);

  clone
    .querySelectorAll(
      '[aria-hidden="true"], .visual-support, .visual-emoji, .emoji-picker-visual, .emoji-picker-shell, .choice-card-visual, .choice-board-visual'
    )
    .forEach((node) => node.remove());

  return stripEmojiAndVisualNoise(clone.innerText || clone.textContent || "");
}

export function getReadableText(target) {
  const interactive = target.closest?.("button, a, summary, label");
  const readable =
    interactive ??
    target.closest?.("h1, h2, h3, p, strong, small, li, legend, span");

  if (!readable) {
    return "";
  }

  const visibleText = getTextWithoutVisuals(readable);

  if (visibleText) {
    return visibleText.slice(0, 220);
  }

  const ariaLabel = readable.getAttribute?.("aria-label");
  return stripEmojiAndVisualNoise(ariaLabel).slice(0, 220);
}

export function speakText(text, rate = 0.9) {
  if (!text || typeof window === "undefined" || !window.speechSynthesis) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

/** Local voices are preferred; browser default requires a deliberate fallback selection.
 * Empty voice enumeration is common during initialization and is not proof of unsupported speech.
 */
export function resolveSpeechVoice(voices,allowSystem=false,language="en"){
 const rows=Array.isArray(voices)?voices:[];
 const matches=voice=>typeof voice?.lang==="string"&&voice.lang.toLowerCase().split("-")[0]===language;
 const local=rows.find(v=>v?.localService===true&&matches(v));
 if(local)return {kind:"local",voice:local};
 if(allowSystem)return {kind:"system",voice:rows.find(v=>v?.default&&matches(v))??rows.find(matches)??null};
 return {kind:rows.length?"no-local":"loading",voice:null};
}

/** Invoke within the actual activation handler, not a deferred effect. The caller owns the
 * utterance and may cancel it; no network request is initiated by this module. */
export function startExplicitSpeech({engine,Utterance,text,allowSystem=false,forceDefault=false,rate=0.9,onStart,onEnd,onError,onOwned}){
 if(typeof text!=="string"||!text.trim()||!engine||typeof Utterance!=="function")return {kind:"unavailable"};
 try{
  const selected=allowSystem&&forceDefault?{kind:"system",voice:null}:resolveSpeechVoice(engine.getVoices?.()??[],allowSystem);
  if(selected.kind==="loading"||selected.kind==="no-local")return selected;
  const utterance=new Utterance(text);
  utterance.lang=selected.voice?.lang??"en-US";
  if(selected.voice)utterance.voice=selected.voice;
  utterance.rate=rate;utterance.volume=1;
  utterance.onstart=()=>onStart?.(utterance);
  utterance.onend=()=>onEnd?.(utterance);
  utterance.onerror=event=>onError?.(utterance,event?.error??"unknown");
  onOwned?.(utterance);
  if(engine.paused)engine.resume?.();
  engine.speak(utterance);
  return {kind:selected.kind,utterance};
 }catch{return {kind:"error"};}
}

/** Generate a short, low-volume PCM speaker-test tone without external media or speech. */
export function createDiagnosticTone(){
 const rate=8000,length=2400,bytes=new Uint8Array(44+length*2),v=new DataView(bytes.buffer);
 function ascii(offset,text){for(let i=0;i<text.length;i++)bytes[offset+i]=text.charCodeAt(i);}
 ascii(0,"RIFF");v.setUint32(4,36+length*2,true);ascii(8,"WAVE");ascii(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ascii(36,"data");v.setUint32(40,length*2,true);
 for(let i=0;i<length;i++){const envelope=Math.min(1,i/160,(length-1-i)/160);v.setInt16(44+i*2,Math.round(Math.sin(2*Math.PI*440*i/rate)*3500*envelope),true);}
 const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
 let encoded="";
 for(let i=0;i<bytes.length;i+=3){const bits=(bytes[i]<<16)|((bytes[i+1]??0)<<8)|(bytes[i+2]??0);encoded+=alphabet[(bits>>18)&63]+alphabet[(bits>>12)&63]+(i+1<bytes.length?alphabet[(bits>>6)&63]:"=")+(i+2<bytes.length?alphabet[bits&63]:"=");}
 return "data:audio/wav;base64,"+encoded;
}

/** Coordinate explicit member playback. A new user activation stops the previous
 * owner before starting; stale cleanup cannot release a newer owner. No message
 * text or member identity is retained. */
export function createMemberAudioCoordinator(){
 let active=null;
 return {
  claim(owner,stop){
   if(!owner||typeof stop!=="function")return false;
   const previous=active;
   active={owner,stop};
   if(previous&&previous.owner!==owner)previous.stop();
   return true;
  },
  release(owner){if(active?.owner===owner){active=null;return true;}return false;},
  isActive(){return active!==null;},
  stop(){const previous=active;active=null;previous?.stop();},
 };
}
export const memberAudioCoordinator=createMemberAudioCoordinator();
