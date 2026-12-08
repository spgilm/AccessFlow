/**
 * Source file for AccessFlow. Provides part of the app's student, staff, data, service, or utility layer.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { useContext,useEffect,useState } from "react";
import {PresentationStorage} from "./presentationStorage.js";
import { deploymentMode, activeStorageKey } from "../utils/deploymentMode.js";

export function useLocalStorage(key, fallbackValue) {
  const presentation=useContext(PresentationStorage);
  const storageKey = activeStorageKey(key, deploymentMode);
  const [value, setValue] = useState(() => {
    if(presentation)return presentation.has(key)?presentation.get(key):fallbackValue;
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
