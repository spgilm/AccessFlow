/**
 * Source file for AccessFlow. Provides part of the app's student, staff, data, service, or utility layer.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { useEffect, useState } from "react";
import { deploymentMode, scopedStorageKey } from "../utils/deploymentMode.js";

export function useLocalStorage(key, fallbackValue) {
  const storageKey = scopedStorageKey(key, deploymentMode);
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : fallbackValue;
    } catch {
      return fallbackValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // In private browsing or restricted environments, localStorage may fail.
      // The app still works for the active session.
    }
  }, [storageKey, value]);

  return [value, setValue];
}
