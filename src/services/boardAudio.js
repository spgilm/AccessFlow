/** Approved short PCM WAV phrases. No microphone, network, or speech synthesis. */
const maxBytes=1000000;
const normalize=text=>String(text??"").trim().replace(/\s+/g," ").toLowerCase();
export function preparePhraseAudio(bytes,phrase){
 if(!(bytes instanceof Uint8Array)||bytes.length<44||bytes.length>maxBytes||!normalize(phrase))throw Error("Choose a short PCM WAV and a spoken phrase.");
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=offset=>String.fromCharCode(...bytes.subarray(offset,offset+4));
 if(tag(0)!=="RIFF"||tag(8)!=="WAVE"||view.getUint32(4,true)!==bytes.length-8)throw Error("Invalid WAV file.");
 let format=null,data=null;
 for(let offset=12;offset+8<=bytes.length;){
  const size=view.getUint32(offset+4,true),start=offset+8,end=start+size;
  if(end>bytes.length||end+(size%2)>bytes.length)throw Error("Invalid WAV chunk.");
  if(tag(offset)==="fmt "){if(format||size<16)throw Error("Invalid WAV format.");format=start;}
  if(tag(offset)==="data"){if(data)throw Error("Duplicate audio data.");data=bytes.subarray(start,end);}
  offset=end+(size%2);
  if(offset===bytes.length)break;
  if(offset+8>bytes.length)throw Error("Invalid WAV ending.");
 }
 if(format===null||!data||view.getUint16(format,true)!==1||view.getUint16(format+14,true)!==16)throw Error("Use uncompressed 16-bit PCM WAV.");
 const channels=view.getUint16(format+2,true),rate=view.getUint32(format+4,true),align=channels*2;
 if(![1,2].includes(channels)||rate<8000||rate>48000||view.getUint16(format+12,true)!==align||view.getUint32(format+8,true)!==rate*align||!data.length||data.length%align||data.length/(rate*align)>10)throw Error("Use mono or stereo WAV, up to 10 seconds.");
 // Rebuild the canonical WAV header and retain only audio samples, not metadata.
 const out=new Uint8Array(44+data.length),v=new DataView(out.buffer);
 const write=(offset,text)=>{for(let i=0;i<text.length;i++)out[offset+i]=text.charCodeAt(i);};
 write(0,"RIFF");v.setUint32(4,out.length-8,true);write(8,"WAVE");write(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,rate,true);v.setUint32(28,rate*align,true);v.setUint16(32,align,true);v.setUint16(34,16,true);write(36,"data");v.setUint32(40,data.length,true);out.set(data,44);
 let binary="";for(let i=0;i<out.length;i+=8192)binary+=String.fromCharCode(...out.subarray(i,i+8192));
 return {version:1,phrase:String(phrase).trim(),dataUrl:"data:audio/wav;base64,"+btoa(binary)};
}
export function approvedPhraseAudio(item){
 const clip=item?.recordedAudio,phrase=normalize(item?.phraseText||item?.label);
 if(!clip||clip.version!==1||!phrase||normalize(clip.phrase)!==phrase||typeof clip.dataUrl!=="string"||clip.dataUrl.length>1400000||!/^data:audio\/wav;base64,[A-Za-z0-9+/]+={0,2}$/.test(clip.dataUrl))return null;
 try{
  const raw=atob(clip.dataUrl.split(",")[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  const canonical=preparePhraseAudio(bytes,clip.phrase);
  return canonical.dataUrl===clip.dataUrl?clip:null;
 }catch{return null;}
}
/** Exact full-message matching only. Ambiguous matches fail closed. */
export function matchingPhraseAudio(items,message){
 const wanted=normalize(message);
 if(!wanted||!Array.isArray(items))return null;
 const matches=items.filter(item=>normalize(item?.phraseText||item?.label)===wanted).map(approvedPhraseAudio).filter(Boolean);
 return matches.length===1?matches[0]:null;
}

/** Conservative encoded storage budget for newly saved recordings. Existing imported
 * clips are never silently removed, even when they exceed these limits. */
export const boardAudioLimits=Object.freeze({maxClips:20,maxEncodedChars:750000});
export function boardAudioUsage(items,excludeId){
 let clips=0,encodedChars=0;
 for(const item of Array.isArray(items)?items:[]){
  if(item?.id===excludeId||!item?.recordedAudio)continue;
  clips++;encodedChars+=typeof item.recordedAudio.dataUrl==="string"?item.recordedAudio.dataUrl.length:0;
 }
 return {clips,encodedChars};
}
/** Validate replacement at the current profile boundary, not just in a form draft. */
export function canSaveBoardAudio(items,itemId,clip){
 const rows=Array.isArray(items)?items:[],matches=rows.filter(item=>item?.id===itemId);
 if(matches.length!==1)return false;
 if(clip===null)return true;
 if(!approvedPhraseAudio({...matches[0],recordedAudio:clip}))return false;
 const usage=boardAudioUsage(rows,itemId);
 return usage.clips+1<=boardAudioLimits.maxClips&&usage.encodedChars+clip.dataUrl.length<=boardAudioLimits.maxEncodedChars;
}
