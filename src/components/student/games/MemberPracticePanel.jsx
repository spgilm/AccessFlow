/** Optional practice scenarios with local feedback and explicit exit. Practice selections are not clinical or educational assessment records. */
import {useEffect,useRef,useState} from "react";
import SnackPractice from "./SnackPractice.jsx";
import {practiceTopics,practiceChoices,practiceFeedback} from "../../../utils/memberPractice.js";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import MemberIllustration from "../MemberIllustration.jsx";
import {memberPracticeArt} from "../../../utils/sitewideArt.js";
import {memberAccessPreferences} from "../../../utils/memberAccessPreferences.js";
export default function MemberPracticePanel({displaySettings}){
 const [topicId,setTopicId]=useState(null),[choice,setChoice]=useState(null),[hint,setHint]=useState(false);
 const [snack,setSnack]=useState(false),[returnFocus,setReturnFocus]=useState(false);
 const snackLauncher=useRef(null);
 useEffect(()=>{if(!snack&&returnFocus){snackLauncher.current?.focus();setReturnFocus(false);}},[snack,returnFocus]);
 const topic=practiceTopics.find(t=>t.id===topicId),feedback=practiceFeedback(topic,choice),visuals=shouldShowVisuals(displaySettings);
 function chooseTopic(id){setTopicId(id);setChoice(null);setHint(false);}
 return <details className="af-member-practice"><summary>{visuals?<MemberIllustration name="book"/>:null}<span>Practice everyday skills</span></summary><div className="af-practice-body">
 <p>Practice for yourself. No score or record is saved. You can stop whenever you want.</p>
 {snack?<SnackPractice visuals={visuals} onStop={()=>{setSnack(false);setReturnFocus(true);}}/>:!topic?<div className="af-practice-topics" role="group" aria-label="Choose a practice topic"><button type="button" ref={snackLauncher} onClick={()=>setSnack(true)}>{visuals?<MemberIllustration name="food"/>:null}<span>Plan a snack</span></button>{practiceTopics.map(t=><button type="button" key={t.id} onClick={()=>chooseTopic(t.id)}>{visuals?<MemberIllustration name={memberPracticeArt(t.id)}/>:null}<span>{t.title}</span></button>)}</div>:<section className="af-practice-question" aria-label={topic.title+" practice"}><h3>{topic.title}</h3><p>{memberAccessPreferences(displaySettings).easyReadCommunication?(topic.shortPrompt??topic.prompt):topic.prompt}</p><div className="af-practice-choices" role="group" aria-label="Choose an answer">{practiceChoices(topic,displaySettings?.reducedChoiceMode===true).map(c=><button key={c.index} type="button" aria-pressed={choice===c.index} onClick={()=>setChoice(c.index)}>{c.label}</button>)}</div><p role="status">{feedback?.text??(hint?topic.hint:"Choose an answer or ask for a hint.")}</p><div className="af-practice-actions"><button type="button" onClick={()=>setHint(true)}>Show hint</button><button type="button" onClick={()=>{setChoice(null);setHint(false);}}>Try again</button><button type="button" onClick={()=>chooseTopic(null)}>Choose another topic</button><button type="button" onClick={()=>chooseTopic(null)}>Stop practice</button></div></section>}
 </div></details>;
}
