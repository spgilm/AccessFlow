/** State transitions for the pretend laundry room; no persistence or real machinery. */
export const laundryItems = Object.freeze([
  { id: "shirt", label: "Shirt", symbol: "👕" },
  { id: "towel", label: "Towel", symbol: "🟨" },
  { id: "socks", label: "Socks", symbol: "🧦" },
].map(Object.freeze));

export const laundryStages = Object.freeze([
  "Dirty clothes", "In basket", "Pretend washed", "Put away",
]);
const HISTORY_LIMIT = 20;

export function initialLaundry() {
  return { positions: laundryItems.map(() => 0), past: [] };
}

/**
 * Apply one move, reset or undo. Positions correspond to laundryItems in order.
 * @param {{positions: number[], past: number[][]}} state
 * @param {{type: string, id?: string}} action
 * @returns {{positions: number[], past: number[][]}} Original state on a no-op.
 */
export function laundryAction(state, action) {
  if (action.type === "undo") {
    if (!state.past.length) return state;
    return {
      positions: state.past.at(-1),
      past: state.past.slice(0, -1),
    };
  }

  let positions;
  if (action.type === "reset") {
    positions = initialLaundry().positions;
  } else {
    const index = laundryItems.findIndex(item => item.id === action.id);
    if (index < 0 || !["next", "back"].includes(action.type)) return state;

    const direction = action.type === "next" ? 1 : -1;
    const next = Math.max(0, Math.min(laundryStages.length - 1, state.positions[index] + direction));
    if (next === state.positions[index]) return state;
    positions = state.positions.map((value, i) => i === index ? next : value);
  }

  if (positions.every((value, index) => value === state.positions[index])) return state;

  // Copy the previous positions into the bounded history so reset is reversible too.
  return {
    positions,
    past: [...state.past, state.positions].slice(-HISTORY_LIMIT),
  };
}
