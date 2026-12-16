/** Local outing rehearsal. The destinations, supplies and accommodations are fictional. */
export const destinations = Object.freeze([
  { id: "library", label: "Library", art: "book", activity: "Choose a book" },
  { id: "park", label: "Park", art: "sunflower", activity: "Enjoy the park" },
  { id: "cafe", label: "Café", art: "cup", activity: "Choose a drink" },
].map(Object.freeze));

export const supplies = Object.freeze([
  { id: "water", label: "Water", art: "water" },
  { id: "bag", label: "Bag", art: "shopping" },
  { id: "headphones", label: "Headphones", art: "headphones" },
  { id: "calendar", label: "Plan", art: "calendar" },
].map(Object.freeze));

export const accommodations = Object.freeze([
  { id: "quiet", label: "Quiet space", art: "quiet" },
  { id: "time", label: "More time", art: "clock" },
  { id: "help", label: "Someone to help", art: "help" },
  { id: "pictures", label: "Picture instructions", art: "book" },
].map(Object.freeze));

export const outingStages = Object.freeze(["Plan", "Pack", "Get ready", "Visit"]);
const HISTORY_LIMIT = 20;

function emptyPlan() {
  return { destination: null, supplies: [], accommodations: [], stage: 0, paused: false };
}

export function initialOuting() {
  return { plan: emptyPlan(), history: [] };
}

/** Return a toggled list only for a known catalog ID. */
function toggleChoice(selected, catalog, id) {
  if (!catalog.some(item => item.id === id)) return selected;
  return selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id];
}

/**
 * Apply one voluntary rehearsal action. No items or accommodations are mandatory.
 * @param {{plan: object, history: object[]}} state Current local plan and undo snapshots.
 * @param {{type: string, id?: string}} action Explicit UI action.
 * @returns {{plan: object, history: object[]}} Original reference for rejected actions.
 */
export function outingAction(state, action) {
  const { plan, history } = state;
  if (action.type === "undo") {
    return history.length ? { plan: history.at(-1), history: history.slice(0, -1) } : state;
  }

  let next = plan;
  switch (action.type) {
    case "reset":
      next = emptyPlan();
      if (JSON.stringify(next) === JSON.stringify(plan)) return state;
      break;
    case "destination":
      if (plan.paused || !destinations.some(item => item.id === action.id) || plan.destination === action.id) return state;
      next = { ...plan, destination: action.id };
      break;
    case "supply": {
      if (plan.paused) return state;
      const selected = toggleChoice(plan.supplies, supplies, action.id);
      if (selected === plan.supplies) return state;
      next = { ...plan, supplies: selected };
      break;
    }
    case "accommodation": {
      if (plan.paused) return state;
      const selected = toggleChoice(plan.accommodations, accommodations, action.id);
      if (selected === plan.accommodations) return state;
      next = { ...plan, accommodations: selected };
      break;
    }
    case "next":
      if (plan.paused || !plan.destination || plan.stage === outingStages.length - 1) return state;
      next = { ...plan, stage: plan.stage + 1 };
      break;
    case "back":
      if (plan.paused || plan.stage === 0) return state;
      next = { ...plan, stage: plan.stage - 1 };
      break;
    case "pause":
      if (plan.paused) return state;
      next = { ...plan, paused: true };
      break;
    case "resume":
      if (!plan.paused) return state;
      next = { ...plan, paused: false };
      break;
    default:
      return state;
  }
  return { plan: next, history: [...history, plan].slice(-HISTORY_LIMIT) };
}
