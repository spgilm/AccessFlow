/**
 * useReadAloudEffect
 *
 * Enables click-to-read behavior when text-to-speech is enabled.
 */
import { useEffect,useRef } from "react";
import { getReadableText, speakText } from "../utils/readAloudHelpers.js";

import {memberSpeech} from "../utils/memberSpeech.js";

export function useReadAloudEffect(textToSpeechEnabled,scope) {
  const owner=useRef(Symbol("read aloud"));
  useEffect(() => {
    if (!textToSpeechEnabled || typeof window === "undefined" || !window.speechSynthesis) {
      return undefined;
    }

    function handleReadClick(event) {
      if(document.visibilityState==="hidden")return;
      if(event.target.closest?.("[data-explicit-speech]"))return;
      const text = getReadableText(event.target);
      speakText(text, 0.9,owner.current);
    }

    const stopWhenHidden=()=>{if(document.visibilityState==="hidden")memberSpeech.stop(owner.current);};
    document.addEventListener("visibilitychange",stopWhenHidden);
    document.addEventListener("click", handleReadClick, true);

    return () => {
      document.removeEventListener("visibilitychange",stopWhenHidden);
      document.removeEventListener("click", handleReadClick, true);
      memberSpeech.stop(owner.current);
    };
  }, [textToSpeechEnabled,scope]);
}
