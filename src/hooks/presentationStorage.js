/** Context carrying the guided fictional session's in-memory Map; provider owns lifetime. No shared persistent storage. */
import {createContext} from "react";
// Guided sessions share an in-memory map across staff/member remounts. The
// ordinary sandbox and authenticated workspace never use this map.
export const PresentationStorage = createContext(null);
