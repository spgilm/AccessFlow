/** Pretend lunch packing. All items are fictional; no dietary guidance or care records. */
export const lunchItems = Object.freeze([
  { id: "sandwich", label: "Sandwich", symbol: "🥪" },
  { id: "apple", label: "Apple", symbol: "🍎" },
  { id: "water", label: "Water", symbol: "💧" },
  { id: "crackers", label: "Crackers", symbol: "🍘" },
].map(Object.freeze));

export const lunchContainers = Object.freeze([
  { id: "box", label: "Lunch box", symbol: "🍱" },
  { id: "bag", label: "Lunch bag", symbol: "🎒" },
].map(Object.freeze));

const HISTORY_LIMIT = 20;

function emptyLunch() {
  return { container: "box", items: [], closed: false, paused: false };
}

export function initialLunch() {
  return { lunch: emptyLunch(), history: [] };
}

/**
 * Edit a local lunch, explicitly close/reopen it, or take a break.
 * Empty containers are allowed; the member decides what to pack.
 * @param {{lunch: object, history: object[]}} state
 * @param {{type: string, id?: string}} action
 * @returns {{lunch: object, history: object[]}} The original state for a rejected action.
 */
export function lunchAction(state, action) {
  const { lunch, history } = state;
  if (action.type === "undo") {
    return history.length ? { lunch: history.at(-1), history: history.slice(0, -1) } : state;
  }

  let next;
  switch (action.type) {
    case "reset":
      if (lunch.container === "box" && !lunch.items.length && !lunch.closed && !lunch.paused) return state;
      next = emptyLunch();
      break;
    case "pause":
      if (lunch.paused) return state;
      next = { ...lunch, paused: true };
      break;
    case "resume":
      if (!lunch.paused) return state;
      next = { ...lunch, paused: false };
      break;
    case "container":
      if (lunch.paused || lunch.closed || lunch.container === action.id ||
          !lunchContainers.some(item => item.id === action.id)) return state;
      next = { ...lunch, container: action.id };
      break;
    case "toggle":
      if (lunch.paused || lunch.closed || !lunchItems.some(item => item.id === action.id)) return state;
      next = {
        ...lunch,
        items: lunch.items.includes(action.id)
          ? lunch.items.filter(id => id !== action.id)
          : [...lunch.items, action.id],
      };
      break;
    case "close":
      if (lunch.paused || lunch.closed) return state;
      next = { ...lunch, closed: true };
      break;
    case "open":
      if (lunch.paused || !lunch.closed) return state;
      next = { ...lunch, closed: false };
      break;
    default:
      return state;
  }

  return { lunch: next, history: [...history, lunch].slice(-HISTORY_LIMIT) };
}
