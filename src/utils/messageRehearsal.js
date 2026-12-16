/** Local AAC rehearsal. Drafts are not communication events or saved profile data. */
export const MESSAGE_LIMIT = 12;

/** Preserve the configured vocabulary order and ignore invalid or duplicate IDs. */
export function rehearsalVocabulary(settings, includePhrases = true) {
  const groups = [["words", settings?.coreWords]];
  if (includePhrases) groups.push(["phrases", settings?.quickPhrases]);

  const seen = new Set();
  return groups.flatMap(([group, items]) => {
    if (!Array.isArray(items)) return [];
    return items.flatMap(item => {
      if (typeof item?.id !== "string" || !item.id.trim() ||
          typeof item.label !== "string" || !item.label.trim()) return [];
      const key = group + ":" + item.id;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ ...item, key, group, label: item.label.trim() }];
    });
  });
}

export function initialMessageDraft() {
  return { parts: [], showing: false };
}

/**
 * Apply a private editing action. Showing the message is a separate explicit action.
 * @param {{parts: string[], showing: boolean}} state
 * @param {{type: string, key?: string, vocabulary?: object[]}} action
 * @returns {{parts: string[], showing: boolean}} Prior state for rejected actions.
 */
export function messageDraftAction(state, action) {
  switch (action.type) {
    case "add": {
      if (state.showing || state.parts.length >= MESSAGE_LIMIT) return state;
      const item = action.vocabulary?.find(entry => entry.key === action.key);
      if (!item || typeof item.label !== "string" || !item.label.trim()) return state;
      return { ...state, parts: [...state.parts, item.label] };
    }
    case "undo":
      return !state.showing && state.parts.length
        ? { ...state, parts: state.parts.slice(0, -1) } : state;
    case "clear":
      return state.parts.length || state.showing ? initialMessageDraft() : state;
    case "show":
      return state.parts.length && !state.showing ? { ...state, showing: true } : state;
    case "edit":
      return state.showing ? { ...state, showing: false } : state;
    default:
      return state;
  }
}
