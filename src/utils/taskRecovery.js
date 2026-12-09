/** Explicit member task recovery messages, not observations or task-state updates. */
const actions=Object.freeze({
 help:Object.freeze({type:"help-request-builder",label:"I need help"}),
 later:Object.freeze({type:"try-again-later",label:"I want to try later"}),
 decline:Object.freeze({type:"schedule-change-request",label:"I do not want to do this task"}),
});
/** Return a contextual support request for a known explicit action and valid activity; never alter the activity. */
export function taskRecoveryEvent(activity,action){
 if(!activity?.id||typeof activity.label!=="string"||!Object.hasOwn(actions,action))return null;
 const choice=actions[action];
 return {type:choice.type,label:choice.label+": "+activity.label,activityId:activity.id,activityLabel:activity.label};
}
