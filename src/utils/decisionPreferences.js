/** Member-controlled decision messages. This is preference expression, not consent verification. */
const alternatives=Object.freeze([
 Object.freeze({id:"none",label:"None of these",emoji:"✋",icon:"xmark"}),
 Object.freeze({id:"later",label:"I need more time",emoji:"⏳",icon:"clock"}),
 Object.freeze({id:"stop",label:"I don't want to choose",emoji:"🛑",icon:"stop"}),
]);
/** Return a new list of refusal and deferral choices, independent of configured activity options. */
export function decisionAlternatives(){
 // Copy each descriptor so consumers cannot modify the shared defaults.
 return alternatives.map(item=>({...item}));
}
/** Build a support message only for an explicitly selected known alternative; never assert consent. */
export function decisionAlternativeEvent(id){
 // Match the stable alternative identity; unknown input is not a selection.
 const item=alternatives.find(choice=>choice.id===id);
 return item?{type:"decision-choice",label:"Decision preference: "+item.label,activityId:null,activityLabel:null}:null;
}
