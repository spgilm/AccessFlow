/** Pure presentation navigation; never modifies completion, prompts or activity data. */
export function stepViewIndex(steps,stepId){
 const rows=Array.isArray(steps)?steps:[];
 const selected=rows.findIndex(row=>row.id===stepId);
 if(selected>=0)return selected;
 const unfinished=rows.findIndex(row=>!row.completed);
 return unfinished>=0?unfinished:0;
}
export function moveStepView(steps,index,delta){
 const rows=Array.isArray(steps)?steps:[];
 if(!rows.length)return null;
 return rows[Math.max(0,Math.min(rows.length-1,index+delta))].id;
}

export function memberStepPreferences(settings){return {single:settings?.singleStepByDefault===true,speech:settings?.showSpokenStepInstructions===true};}
export function stepSpeechText(step){return typeof step?.label==="string"?step.label.trim():"";}

/** After an explicitly completed step, offer the next unfinished step, wrapping only
 * when an earlier step is unfinished. Never changes the stored checklist. */
export function nextUnfinishedStep(steps,completedId){
 const rows=Array.isArray(steps)?steps:[];
 const index=rows.findIndex(row=>row.id===completedId);
 if(index<0||rows[index].completed)return null;
 const next=[...rows.slice(index+1),...rows.slice(0,index)].find(row=>!row.completed);
 return next?.id??null;
}
