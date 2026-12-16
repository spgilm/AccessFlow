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

/** Read-only preview of the next unfinished instruction; never implies task
 * completion or replaces the member's explicitly selected step. */
export function dailyFocusInstruction(activity){
 const steps=Array.isArray(activity?.steps)?activity.steps:[];
 if(activity?.completed)return null;
 const index=steps.findIndex(step=>step&&!step.completed);
 if(index<0)return null;
 const label=typeof steps[index].label==="string"?steps[index].label.trim():"";
 return label?{label,number:index+1,total:steps.length}:null;
}
