/**
 * Source file for AccessFlow. Provides part of the app's student, staff, data, service, or utility layer.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { useEffect, useState } from "react";
import { deploymentMode, activeStorageKey } from "../utils/deploymentMode.js";

export function useLocalStorage(key, fallbackValue) {
  const storageKey = activeStorageKey(key, deploymentMode);
  const [value, setValue] = useState(() => {
    if(!storageKey)return fallbackValue;
    try {
      const stored = window.localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : fallbackValue;
    } catch {
      return fallbackValue;
    }
  });

  useEffect(() => {
    if(!storageKey)return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // In private browsing or restricted environments, localStorage may fail.
      // The app still works for the active session.
    }
  }, [storageKey, value]);

  return [value, setValue];
}
