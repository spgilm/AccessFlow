/** Compose a message without producing any support event. A draft is transient
 * presentation state; only the explicit Say action calls commitAacMessage. */
export function aacMessageText(parts) {
  return parts.map(part=>part.phraseText||part.label).join(" ").replace(/\s+/g," ").trim();
}

/** Create exactly one intentional communication event; empty drafts do nothing.
 * This records the member's intent, not verified delivery or staff observation. */
export function commitAacMessage(parts, speak, record) {
  const message=aacMessageText(parts);
  if(!message)return false;
  speak(message);
  record({type:"board-message",label:message,activityId:null,activityLabel:null});
  return true;
}
