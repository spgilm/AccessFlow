/** Optional, session-local one-step activity with explicit skip and focus recovery. */
import {useEffect,useReducer,useRef} from "react";
import PracticeSpeechControls from "./PracticeSpeechControls.jsx";
import MemberIllustration from "../MemberIllustration.jsx";
import {initialPracticePlan,practicePlanAction,practicePlanChoice} from "../../../utils/practicePlans.js";

export default function PracticePlan({plan,visuals,onStop,spoken=false,suspended=false}) {
  const [state,dispatch]=useReducer((previous,action)=>practicePlanAction(plan,previous,action),undefined,initialPracticePlan);
  const heading=useRef(null);
  const step=plan.steps[state.step];
  useEffect(()=>{heading.current?.focus();},[state.step]);
  return <section className="af-plan-practice" aria-label={plan.title+" practice"} data-practice-step={state.step}>
    <h3 ref={heading} tabIndex={-1}>{step?step.label:plan.summary}</h3>
    <p>{step?`Step ${state.step+1} of ${plan.steps.length}. Choose one, or skip.`:"You can change your choices or stop."}</p>
    {spoken&&step?<PracticeSpeechControls text={step.label+". "+step.options.map(option=>option.label).join(". ")} suspended={suspended}/>:null}
    {step?<div className="af-plan-choices" role="group" aria-label={step.label}>
      {step.options.map(option=><button type="button" key={option.id} aria-pressed={practicePlanChoice(step,state)?.id===option.id}
        onClick={()=>dispatch({type:"choose",id:option.id})}>{visuals?<MemberIllustration name={option.art}/>:null}<span>{option.label}</span></button>)}
    </div>:<dl className="af-plan-result">{plan.steps.map(item=>{
      const choice=practicePlanChoice(item,state);
      return <div key={item.id}><dt>{item.result}</dt><dd>{visuals&&choice?<MemberIllustration name={choice.art}/>:null}<span>{choice?.label??"Not chosen"}</span></dd></div>;
    })}</dl>}
    <div className="af-practice-actions">
      {state.step>0?<button type="button" onClick={()=>dispatch({type:"back"})}>Previous step</button>:null}
      {step?<><button type="button" onClick={()=>dispatch({type:"next"})}>Next step</button><button type="button" onClick={()=>dispatch({type:"skip"})}>Skip this step</button></>:null}
      <button type="button" onClick={()=>{dispatch({type:"reset"});heading.current?.focus();}}>Start over</button>
      <button type="button" onClick={onStop}>Stop practice</button>
    </div>
  </section>;
}
