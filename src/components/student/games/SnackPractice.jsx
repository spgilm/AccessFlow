/** A voluntary pretend snack plan. All selections stay in this mounted component. */
import {useEffect,useReducer,useRef} from 'react';
import {initialSnackPractice,snackPracticeAction,snackPracticeLabel,snackPracticeSteps} from '../../../utils/snackPractice.js';
import PracticeSpeechControls from './PracticeSpeechControls.jsx';
import MemberIllustration from '../MemberIllustration.jsx';

export default function SnackPractice({visuals,onStop,spoken=false,suspended=false}){
 const [state,dispatch]=useReducer(snackPracticeAction,undefined,initialSnackPractice);
 const heading=useRef(null);
 const step=snackPracticeSteps[state.step];
 useEffect(()=>{heading.current?.focus();},[state.step]);
 return <section className="af-snack-practice" aria-label="Plan a pretend snack" data-practice-step={state.step}>
   <h3 tabIndex={-1} ref={heading}>{step?step.label:'Your pretend snack'}</h3>
   <p>{step?`Step ${state.step+1} of ${snackPracticeSteps.length}. Choose one, or skip.`:'You can change your choices or stop.'}</p>
   {spoken&&step?<PracticeSpeechControls text={step.label+'. '+step.options.map(option=>option.label).join('. ')} suspended={suspended}/>:null}
   {step?<div className="af-snack-choices" role="group" aria-label={step.label}>
     {step.options.map(option=><button type="button" key={option.id} aria-pressed={state[step.id]===option.id}
       onClick={()=>dispatch({type:'choose',id:option.id})}>{visuals?<MemberIllustration name={option.art}/>:null}<span>{option.label}</span></button>)}
   </div>:<dl className="af-snack-result"><div><dt>Snack</dt><dd>{snackPracticeLabel('food',state.food)}</dd></div><div><dt>Drink</dt><dd>{snackPracticeLabel('drink',state.drink)}</dd></div></dl>}
   <div className="af-practice-actions">
    {state.step>0?<button type="button" onClick={()=>dispatch({type:'back'})}>Previous step</button>:null}
    {step?<><button type="button" onClick={()=>dispatch({type:'next'})}>Next step</button><button type="button" onClick={()=>dispatch({type:'skip'})}>Skip this step</button></>:null}
    <button type="button" onClick={()=>{dispatch({type:'reset'});heading.current?.focus();}}>Start over</button>
    <button type="button" onClick={onStop}>Stop practice</button>
   </div>
 </section>;
}
