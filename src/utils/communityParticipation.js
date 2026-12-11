/** Fictional, optional conversation rehearsal. No scoring, assessment, event recording or personal data. */
const scenarios=[
 {id:"space",prompt:"Someone wants a hug, but you want space.",responses:[
  {id:"no",label:"No, thank you",feedback:"You can say no to touch."},
  {id:"space",label:"I need space",feedback:"You can ask for personal space."},
  {id:"help",label:"I need help",feedback:"You can ask a trusted person for support."}]},
 {id:"join",prompt:"You might want to join a group activity.",responses:[
  {id:"ask",label:"Can I join?",feedback:"You can ask whether there is room to join."},
  {id:"wait",label:"I want to watch first",feedback:"You can take time before deciding."},
  {id:"no",label:"Not today",feedback:"You can choose not to join."}]},
 {id:"understand",prompt:"Someone says something you do not understand.",responses:[
  {id:"repeat",label:"Please say that again",feedback:"You can ask someone to repeat a message."},
  {id:"show",label:"Please show me",feedback:"You can ask for another way to explain."},
  {id:"later",label:"I need more time",feedback:"You can pause the conversation."}]}
];
/** Return fresh practice data for a known scenario; callers may not change shared examples. */
export function socialPracticeScenario(id){
 // Match the stable scenario identity; copy every response to avoid shared mutation.
 const scenario=scenarios.find(s=>s.id===id);
 return scenario?{...scenario,responses:scenario.responses.map(r=>({...r}))}:null;
}
/** Return local explanatory feedback only for a valid explicit response. */
export function socialPracticeFeedback(scenarioId,responseId){
 // Look up the chosen response without scoring it or inferring real-world behavior.
 return socialPracticeScenario(scenarioId)?.responses.find(r=>r.id===responseId)?.feedback??null;
}
/** Build a contextual preparation message from an explicit choice, never a consent or completion record. */
export function outingPreparationEvent(activity,choice){
 if(!activity?.id||typeof activity.label!=="string"||typeof choice?.label!=="string"||!choice.label.trim())return null;
 return {type:"activity-prep",label:"Activity prep: "+choice.label+" for "+activity.label,activityId:activity.id,activityLabel:activity.label};
}

/** Independent participation responses, not attendance or consent records. */
const participationChoices=Object.freeze([
 Object.freeze({id:"prepare",label:"Show me the plan",emoji:"📋",icon:"eye",type:"activity-prep"}),
 Object.freeze({id:"join",label:"I want to join",emoji:"✅",icon:"check",type:"community-access"}),
 Object.freeze({id:"later",label:"Not now",emoji:"⏳",icon:"clock",type:"try-again-later"}),
 Object.freeze({id:"leave",label:"I want to leave",emoji:"✋",icon:"stop",type:"community-access"}),
 Object.freeze({id:"enjoyed",label:"I enjoyed it",emoji:"🙂",icon:"happy",type:"activity-reflection"}),
 Object.freeze({id:"different",label:"Something different next time",emoji:"🔄",icon:"repeat",type:"activity-reflection"}),
]);
/** Copy each declared descriptor; callers cannot alter the shared options. */
export function communityParticipationChoices(){return participationChoices.map(item=>({...item}));}
/** Resolve only a member-selected activity identity, never infer an outing. */
export function selectedCommunityActivity(activities,id){
 return id&&Array.isArray(activities)?activities.find(item=>item?.id===id&&typeof item.label==="string")??null:null;
}
/** Construct one explicitly selected preference with optional activity context. */
export function communityParticipationEvent(id,activity=null){
 // Match the stable response ID, not arbitrary imported text.
 const item=participationChoices.find(choice=>choice.id===id);
 if(!item)return null;
 const context=activity?.id&&typeof activity.label==="string"?activity:null;
 return {type:item.type,label:"Community preference: "+item.label+(context?" — "+context.label:""),activityId:context?.id??null,activityLabel:context?.label??null};
}
