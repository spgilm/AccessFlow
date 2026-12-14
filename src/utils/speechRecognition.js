/** Resolve the optional browser speech-recognition constructor without starting
 * recognition or requesting microphone access. Callers own explicit activation,
 * error handling, stop behavior and UI state. No recognition happens on import.
 * @param {object|undefined} browser Browser global or injected test double.
 * @returns {Function|null} Standard constructor, prefixed fallback, or null.
 */
export function getSpeechRecognitionConstructor(browser=globalThis.window){
 return browser?.SpeechRecognition || browser?.webkitSpeechRecognition || null;
}
