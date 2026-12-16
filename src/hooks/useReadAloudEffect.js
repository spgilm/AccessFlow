/** Click-to-read accessibility. Passive reading never interrupts explicit member
 * communication, and private AAC surfaces require a local voice. */
import { useEffect } from "react";
import { getReadableText,startExplicitSpeech,memberAudioCoordinator } from "../utils/readAloudHelpers.js";

export function useReadAloudEffect(textToSpeechEnabled) {
  useEffect(() => {
    if (!textToSpeechEnabled || typeof window === "undefined" || !window.speechSynthesis) return undefined;
    const owner={};
    let utterance=null,timeout=null;
    function stop(){
      memberAudioCoordinator.release(owner);
      if(timeout!==null){clearTimeout(timeout);timeout=null;}
      if(utterance){utterance=null;window.speechSynthesis.cancel();}
    }
    function handleReadClick(event) {
      if(event.target.closest?.("[data-explicit-speech]"))return;
      // Replace only our own passive reading, never an explicit message.
      stop();
      if(memberAudioCoordinator.isActive())return;
      const text=getReadableText(event.target);
      if(!text)return;
      const privateSurface=Boolean(event.target.closest?.(".aac-board-screen,.af-task-communication"));
      memberAudioCoordinator.claim(owner,stop);
      const finish=u=>{if(utterance===u){utterance=null;if(timeout!==null){clearTimeout(timeout);timeout=null;}memberAudioCoordinator.release(owner);}};
      const result=startExplicitSpeech({
        engine:window.speechSynthesis,Utterance:globalThis.SpeechSynthesisUtterance,text,
        allowSystem:!privateSurface,forceDefault:!privateSurface,
        onOwned:u=>{utterance=u;timeout=setTimeout(stop,5000);},
        onStart:u=>{if(utterance===u&&timeout!==null){clearTimeout(timeout);timeout=null;}},
        onEnd:finish,onError:finish,
      });
      if(!result.utterance)stop();
    }
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener("click",handleReadClick,true);
    document.addEventListener("visibilitychange",hide);
    return ()=>{
      document.removeEventListener("click",handleReadClick,true);
      document.removeEventListener("visibilitychange",hide);
      stop();
    };
  }, [textToSpeechEnabled]);
}
