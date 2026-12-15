/** Optional practice with picture-first topic selection, focus recovery and local feedback only. */
import {useEffect,useRef,useState} from "react";
import {practiceTopics,practiceChoices,practiceFeedback,practiceTopicPage} from "../../../utils/memberPractice.js";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import MemberIllustration from "../MemberIllustration.jsx";
import {memberPracticeArt} from "../../../utils/sitewideArt.js";

export default function MemberPracticePanel({displaySettings}){
 const [topicId,setTopicId]=useState(null),[choice,setChoice]=useState(null),[hint,setHint]=useState(false),[page,setPage]=useState(0);
 const root=useRef(null),question=useRef(null),returnTopic=useRef(null),speech=useRef(null);
 const [speechStatus,setSpeechStatus]=useState("");
 const topic=practiceTopics.find(t=>t.id===topicId),feedback=practiceFeedback(topic,choice),visuals=shouldShowVisuals(displaySettings);
 const reduced=displaySettings?.reducedChoiceMode===true;
 const {items,page:visiblePage,pageCount}=practiceTopicPage(practiceTopics,reduced,page);

 /** Focus the new question or return to the original choice after explicit navigation. */
 useEffect(()=>{
   if(topicId){question.current?.focus();return;}
   if(returnTopic.current){
     const buttons=Array.from(root.current?.querySelectorAll("[data-practice-topic]")??[]);
     (buttons.find(button=>button.dataset.practiceTopic===returnTopic.current)??buttons[0])?.focus();
     returnTopic.current=null;
   }
 },[topicId]);

 /** Speak only the fictional prompt after an explicit action, using an available local voice. */
 function stopReading(){if(speech.current){speech.current=null;window.speechSynthesis?.cancel();}setSpeechStatus("");}
 function readQuestion(){
  const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;
  if(!synth||!Utterance){setSpeechStatus("Reading is not available on this device.");return;}
  const voice=synth.getVoices().find(v=>v.localService&&/^en(?:-|$)/i.test(v.lang));
  if(!voice){setSpeechStatus("No on-device English voice is available.");return;}
  stopReading();
  const utterance=new Utterance(topic.prompt);utterance.voice=voice;utterance.rate=0.85;speech.current=utterance;
  utterance.onend=()=>{if(speech.current===utterance){speech.current=null;setSpeechStatus("");}};
  utterance.onerror=()=>{if(speech.current===utterance){speech.current=null;setSpeechStatus("Reading stopped.");}};
  synth.cancel();synth.speak(utterance);setSpeechStatus("Reading question.");
 }
 useEffect(()=>()=>{if(speech.current){speech.current=null;window.speechSynthesis?.cancel();}},[]);
 function chooseTopic(id){stopReading();if(id)returnTopic.current=id;setTopicId(id);setChoice(null);setHint(false);}
 return <details ref={root} className="af-member-practice" onToggle={event=>{if(!event.currentTarget.open&&speech.current)stopReading();}}><summary>{visuals?<MemberIllustration name="book"/>:null}<span>Practice everyday skills</span></summary><div className="af-practice-body">
 <p>Practice for yourself. No score or record is saved. You can stop whenever you want.</p>
 {!topic?<><div className="af-practice-topics" role="group" aria-label="Choose a practice topic">{items.map(t=><button type="button" key={t.id} data-practice-topic={t.id} onClick={()=>chooseTopic(t.id)}>{visuals?<MemberIllustration name={memberPracticeArt(t.id)}/>:null}<span>{t.title}</span></button>)}</div>
 {pageCount>1?<div className="af-practice-actions"><p role="status">Choices {visiblePage+1} of {pageCount}</p><button type="button" onClick={()=>setPage((visiblePage+pageCount-1)%pageCount)}>Previous choices</button><button type="button" onClick={()=>setPage((visiblePage+1)%pageCount)}>More choices</button></div>:null}</>:<section className="af-practice-question" aria-label={topic.title+" practice"}><h3 ref={question} tabIndex={-1}>{topic.title}</h3><p>{topic.prompt}</p><div className="af-practice-actions" aria-label="Optional spoken question"><button type="button" onClick={readQuestion}>Read question</button><button type="button" onClick={stopReading}>Stop reading</button></div><p aria-live="polite">{speechStatus}</p><div className="af-practice-choices" role="group" aria-label="Choose an answer">{practiceChoices(topic,reduced).map(c=><button key={c.index} type="button" aria-pressed={choice===c.index} onClick={()=>{setChoice(c.index);setHint(false);}}>{c.label}</button>)}</div><p role="status">{hint?topic.hint:feedback?.text??"Choose an answer or ask for a hint."}</p><div className="af-practice-actions"><button type="button" onClick={()=>setHint(true)}>Show hint</button><button type="button" onClick={()=>{setChoice(null);setHint(false);}}>Try again</button><button type="button" onClick={()=>chooseTopic(null)}>Choose another topic</button><button type="button" onClick={()=>chooseTopic(null)}>Stop practice</button></div></section>}
 </div></details>;
}
