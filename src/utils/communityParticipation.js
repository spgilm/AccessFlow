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
