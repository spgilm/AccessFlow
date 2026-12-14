/** Read-only member-facing view of the selected day's activities, in original schedule order. */
export function memberDailyFocus(activities){
 const rows=Array.isArray(activities)?activities:[];
 const remaining=rows.filter(row=>!row.completed);
 return {current:remaining[0]??null,next:remaining[1]??null,status:rows.length===0?"empty":remaining.length===0?"done":"ready"};
}
/** Only offer shortcuts to routes actually configured for the selected member. */
export function memberFocusRoutes(tabs){
 const ids=new Set((tabs??[]).map(tab=>tab.id));
 return {help:ids.has("help"),talk:ids.has("board"),calm:ids.has("relax")};
}
/** Decorative navigation cue; the existing plain-language route label is always retained. */
export const memberRouteSymbols=Object.freeze({schedule:"📅",choose:"➕",make:"✏️",board:"💬",help:"🙋",relax:"🌿",games:"🎲",profile:"👤"});
