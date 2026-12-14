/** Task-label normalization and local identifier generation. Generated IDs identify records, not credentials or security tokens. */
/** Normalize supplied task text for template matching. */
export function normalizeTaskText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/** Produce a display label from the supplied task text. */
export function toDisplayLabel(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
}

/** Generate a local record identifier with the requested prefix. */
export function createId(prefix = "item") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
