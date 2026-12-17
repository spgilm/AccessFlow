/** Fictional planning scenarios. These choices never become appointments, purchases,
 * completed tasks, scores, or observations. Both options are voluntary. */
export const practicePlans = [
  {id:"appointment", title:"Plan an appointment", art:"calendar", summary:"Your pretend appointment plan", steps:[
    {id:"reminder", label:"Choose a reminder", result:"Reminder", options:[
      {id:"calendar", label:"Use a calendar", art:"calendar"},
      {id:"ask", label:"Ask for a reminder", art:"talk"},
    ]},
    {id:"bring", label:"Choose what to bring", result:"Bring", options:[
      {id:"notes", label:"Notes", art:"book"},
      {id:"water", label:"Water", art:"water"},
    ]},
  ]},
  {id:"shopping-plan", title:"Make a shopping plan", art:"shopping", summary:"Your pretend shopping plan", steps:[
    {id:"item", label:"Choose an item", result:"Item", options:[
      {id:"apple", label:"Apple", art:"food"},
      {id:"bread", label:"Bread", art:"bread"},
    ]},
    {id:"support", label:"Choose shopping support", result:"Support", options:[
      {id:"list", label:"Use a list", art:"book"},
      {id:"ask", label:"Ask for help", art:"help"},
    ]},
  ]},
  {id:"work-plan", title:"Get ready for work", art:"work", summary:"Your pretend work plan", steps:[
    {id:"prepare", label:"Choose how to get ready", result:"Get ready", options:[
      {id:"schedule", label:"Check the schedule", art:"calendar"},
      {id:"ask", label:"Ask what to do first", art:"talk"},
    ]},
    {id:"bring", label:"Choose what to pack", result:"Pack", options:[
      {id:"water", label:"Water", art:"water"},
      {id:"snack", label:"Snack", art:"food"},
    ]},
  ]},
];

/** New, unsaved state for each mounted activity. */
export function initialPracticePlan() {
  return {step:0, choices:{}};
}

/** Advance, return, skip, clear or choose only from the active step. */
export function practicePlanAction(plan,state,action) {
  const step = plan.steps[state.step];
  switch (action?.type) {
    case "reset": return initialPracticePlan();
    case "back": return state.step > 0 ? {...state, step:state.step-1} : state;
    case "next": return step ? {...state, step:state.step+1} : state;
    case "skip": return step ? {step:state.step+1, choices:{...state.choices,[step.id]:null}} : state;
    case "choose":
      if (!step?.options.some(option=>option.id===action.id)) return state;
      return {...state, choices:{...state.choices,[step.id]:state.choices[step.id]===action.id?null:action.id}};
    default: return state;
  }
}

/** Resolve known options; unchosen steps never imply participation. */
export function practicePlanChoice(step,state) {
  return step.options.find(option=>option.id===state.choices[step.id]) ?? null;
}
