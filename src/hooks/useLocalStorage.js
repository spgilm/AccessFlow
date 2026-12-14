/** Storage adapter: guided session memory takes precedence over isolated fictional demo storage. */
import { useContext,useEffect,useState } from "react";
import {PresentationStorage} from "./presentationStorage.js";
import { deploymentMode, activeStorageKey } from "../utils/deploymentMode.js";

/** Read once per mount; persist only when the deployment mode authorizes an active key. */
export function useLocalStorage(key, fallbackValue) {
  const presentation=useContext(PresentationStorage);
  const storageKey = activeStorageKey(key, deploymentMode);
  const [value, setValue] = useState(() => {
    // Guided scenarios never read the ordinary sandbox; a fresh scenario owns its own Map.
    if(presentation)return presentation.has(key)?presentation.get(key):fallbackValue;
    // Authenticated workspace is memory-only until durable scoped persistence is validated.
    if(!storageKey)return fallbackValue;
    try {
      const stored = window.localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : fallbackValue;
    } catch {
      return fallbackValue;
    }
  });

  useEffect(() => {
    if(presentation){presentation.set(key,value);return;}
    if(!storageKey)return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // In private browsing or restricted environments, localStorage may fail.
      // The app still works for the active session.
    }
  }, [presentation,key,storageKey,value]);

  return [value, setValue];
}
