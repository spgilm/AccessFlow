/** Optional practice scenarios with local feedback and explicit exit. Practice selections are not clinical or educational assessment records. */
import {useEffect,useRef,useState} from "react";
import PracticeSpeechControls from "./PracticeSpeechControls.jsx";
import SnackPractice from "./SnackPractice.jsx";
import PracticePlan from "./PracticePlan.jsx";
import {practicePlans} from "../../../utils/practicePlans.js";
import {practiceTopics,practiceChoices,practiceFeedback} from "../../../utils/memberPractice.js";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import MemberIllustration from "../MemberIllustration.jsx";
import {memberPracticeArt} from "../../../utils/sitewideArt.js";
import {memberAccessPreferences} from "../../../utils/memberAccessPreferences.js";

export default function MemberPracticePanel({displaySettings,suspended=false}){
 const [activeId,setActiveId]=useState(null),[choice,setChoice]=useState(null),[hint,setHint]=useState(false);
 const [returnTo,setReturnTo]=useState(null);
 const launchers=useRef(new Map()), heading=useRef(null);
 const topic=practiceTopics.find(t=>t.id===activeId);
 const plan=practicePlans.find(t=>t.id===activeId);
 const feedback=practiceFeedback(topic,choice),visuals=shouldShowVisuals(displaySettings);
 const spoken=displaySettings?.showSpokenStepInstructions===true;
 const prompt=topic&&(memberAccessPreferences(displaySettings).easyReadCommunication?(topic.shortPrompt??topic.prompt):topic.prompt);
 useEffect(()=>{
   if(!activeId&&returnTo){launchers.current.get(returnTo)?.focus();setReturnTo(null);}
   else if(topic)heading.current?.focus();
 },[activeId,returnTo,topic]);
 function openPractice(id){setActiveId(id);setChoice(null);setHint(false);}
 function closePractice(){setReturnTo(activeId);openPractice(null);}
 const launch=(id,title,art)=><button type="button" key={id} ref={node=>{if(node)launchers.current.set(id,node);else launchers.current.delete(id);}} onClick={()=>openPractice(id)}>
   {visuals?<MemberIllustration name={art}/>:null}<span>{title}</span>
 </button>;
 return <details className="af-member-practice"><summary>{visuals?<MemberIllustration name="book"/>:null}<span>Practice everyday skills</span></summary><div className="af-practice-body">
 <p>Practice for yourself. No score or record is saved. You can stop whenever you want.</p>
 {activeId==="snack-plan"?<SnackPractice visuals={visuals} spoken={spoken} suspended={suspended} onStop={closePractice}/>:plan?<PracticePlan key={plan.id} plan={plan} visuals={visuals} spoken={spoken} suspended={suspended} onStop={closePractice}/>:!topic?
   <div className="af-practice-topics" role="group" aria-label="Choose a practice topic">
    {launch("snack-plan","Plan a snack","food")}
    {practicePlans.map(p=>launch(p.id,p.title,p.art))}
    {practiceTopics.map(t=>launch(t.id,t.title,memberPracticeArt(t.id)))}
   </div>:<section className="af-practice-question" aria-label={topic.title+" practice"}>
    <h3 tabIndex={-1} ref={heading}>{topic.title}</h3>
    <div className="af-practice-prompt">{visuals?<MemberIllustration name={memberPracticeArt(topic.id)}/>:null}<p>{prompt}</p></div>
    <div className="af-practice-choices" role="group" aria-label="Choose an answer">{practiceChoices(topic,displaySettings?.reducedChoiceMode===true).map(c=><button key={c.index} type="button" aria-pressed={choice===c.index} onClick={()=>setChoice(c.index)}>{c.label}</button>)}</div>
    <p role="status">{feedback?.text??(hint?topic.hint:"Choose an answer or ask for a hint.")}</p>
    <div hidden={!spoken}>{spoken?<PracticeSpeechControls text={prompt+". "+practiceChoices(topic,displaySettings?.reducedChoiceMode===true).map(c=>c.label).join(". ")} suspended={suspended}/>:null}</div>
    <div className="af-practice-actions">
     <button type="button" onClick={()=>setHint(true)}>Show hint</button>
     <button type="button" onClick={()=>{setChoice(null);setHint(false);}}>Try again</button>
     <button type="button" onClick={closePractice}>Choose another topic</button>
     <button type="button" onClick={closePractice}>Stop practice</button>
    </div>
   </section>}
 </div></details>;
}
