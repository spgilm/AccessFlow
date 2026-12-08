import {createContext} from "react";
// Guided sessions share an in-memory map across staff/member remounts. The
// ordinary sandbox and authenticated workspace never use this map.
export const PresentationStorage = createContext(null);
