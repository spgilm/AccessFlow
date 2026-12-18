/** Fictional, session-only snack planning. Values never represent meals or observations. */
export const snackPracticeSteps=Object.freeze([
 Object.freeze({id:'food',label:'Choose a snack',options:Object.freeze([
   Object.freeze({id:'apple',label:'Apple',art:'food'}),Object.freeze({id:'bread',label:'Bread',art:'bread'})])}),
 Object.freeze({id:'drink',label:'Choose a drink',options:Object.freeze([
   Object.freeze({id:'water',label:'Water',art:'water'}),Object.freeze({id:'juice',label:'Juice',art:'cup'})])}),
]);
export const initialSnackPractice=()=>({step:0,food:null,drink:null});
/** Move or choose only valid in-session options. Skipping remains voluntary. */
export function snackPracticeAction(state,action){
 if(action?.type==='reset')return initialSnackPractice();
 if(action?.type==='next')return {...state,step:Math.min(snackPracticeSteps.length,state.step+1)};
 if(action?.type==='skip'){
  const step=snackPracticeSteps[state.step];
  return step?{...state,[step.id]:null,step:state.step+1}:state;
 }
 if(action?.type==='back')return {...state,step:Math.max(0,state.step-1)};
 if(action?.type==='choose'){
  const step=snackPracticeSteps[state.step];
  if(step?.options.some(option=>option.id===action.id))return {...state,[step.id]:state[step.id]===action.id?null:action.id};
 }
 return state;
}
/** Resolve only a predefined choice, never arbitrary input. */
export function snackPracticeLabel(key,id){
 return snackPracticeSteps.find(step=>step.id===key)?.options.find(option=>option.id===id)?.label??'Not chosen';
}
