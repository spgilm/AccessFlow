/** Member-facing step controls with optional single-step layout and spoken instructions. Step completion and support-level edits require explicit action. */
import {useState,useEffect,useRef} from "react";
import {stepViewIndex,moveStepView,memberStepPreferences,stepSpeechText,nextUnfinishedStep} from "../../../utils/memberStepView.js";
import { shouldShowVisuals } from "../../../data/displaySettings.js";
import EmojiPickerButton from "../../shared/EmojiPickerButton.jsx";
import TimerButton from "../../shared/TimerButton.jsx";
import {taskRecoveryEvent} from "../../../utils/taskRecovery.js";
import {startExplicitSpeech,memberAudioCoordinator} from "../../../utils/readAloudHelpers.js";
import MemberIllustration from "../MemberIllustration.jsx";
import MemberScene from "../MemberScene.jsx";

const promptOptions = [
  "Independent",
  "Verbal prompt",
  "Gesture prompt",
  "Model prompt",
  "Physical assistance",
  "Refused",
  "Skipped",
];

/** Render the saved task sequence, optional support annotations and explicit recovery actions. Callbacks own persistence. */
export default function StudentInlineSteps({
  activity,
  displaySettings,
  onToggleStep,
  onUpdateStepVisual,
  onUpdateStepPrompt,
  onSupportRequest,
  showPromptControls = true,
  showStepNumbers = true,
  showTimers = true,
  showHelp = true,
  taskBoard=null,
  sessionStepView=null,onSessionStepView,
}) {
  const [localView,setLocalView]=useState(null);
  const view=onSessionStepView?sessionStepView:localView;
  function setView(next){if(onSessionStepView)onSessionStepView(next);else setLocalView(next);}
  const preferences=memberStepPreferences(displaySettings);
  const activeView=view?.activityId===activity?.id?view:null;
  const single=Boolean(activity&&(activeView?.single??preferences.single));
  const index=stepViewIndex(activity?.steps,single?activeView?.stepId:null);
  const [speechStatus,setSpeechStatus]=useState("");
  const [advance,setAdvance]=useState(false),[allowSystem,setAllowSystem]=useState(false),[forceDefault,setForceDefault]=useState(false);
  const [taskMessage,setTaskMessage]=useState("");
  const [quickTalkOpen,setQuickTalkOpen]=useState(false);
  useEffect(()=>{setTaskMessage("");setQuickTalkOpen(false);},[activity?.id]);
  const ownedSpeech=useRef(null),startTimer=useRef(null),audioOwner=useRef({});
  function clearStartTimer(){if(startTimer.current!==null){clearTimeout(startTimer.current);startTimer.current=null;}}
  function stopSpeech(){
    memberAudioCoordinator.release(audioOwner.current);
    clearStartTimer();
    if(ownedSpeech.current){ownedSpeech.current=null;globalThis.speechSynthesis?.cancel();}
  }
  useEffect(()=>{setSpeechStatus("");return stopSpeech;},[activity?.id,activity?.steps?.[index]?.id,single,preferences.speech]);
  function speak(text=stepSpeechText(activity?.steps?.[index])){
    if(!text)return;
    stopSpeech();memberAudioCoordinator.claim(audioOwner.current,()=>{stopSpeech();setSpeechStatus("Audio stopped.");});setSpeechStatus("Starting speech.");
    const result=startExplicitSpeech({engine:globalThis.speechSynthesis,Utterance:globalThis.SpeechSynthesisUtterance,text,allowSystem,forceDefault,
      onOwned:u=>{ownedSpeech.current=u;startTimer.current=setTimeout(()=>{if(ownedSpeech.current===u){stopSpeech();setSpeechStatus("Speech did not start. Try the browser default voice or show the written instruction.");}},5000);},onStart:u=>{if(ownedSpeech.current===u){clearStartTimer();setSpeechStatus("Speaking.");}},
      onEnd:u=>{if(ownedSpeech.current===u){clearStartTimer();ownedSpeech.current=null;memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("Finished reading.");}},
      onError:(u,error)=>{if(ownedSpeech.current===u){clearStartTimer();ownedSpeech.current=null;memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("Speech could not play ("+error+").");}}});
    if(result.kind==="loading"||result.kind==="no-local"){memberAudioCoordinator.release(audioOwner.current);setSpeechStatus("No local voice ready. Try again or allow the system voice.");}
    if(result.kind==="error"||result.kind==="unavailable"){stopSpeech();setSpeechStatus("Speech could not start.");}
  }
  function speakStep(){speak();}
  useEffect(()=>{const hide=()=>{if(document.hidden){stopSpeech();setSpeechStatus("Audio stopped when the page became hidden.");}};document.addEventListener("visibilitychange",hide);return ()=>document.removeEventListener("visibilitychange",hide);},[]);
  function toggleStep(step){
    const next=single&&advance?nextUnfinishedStep(activity.steps,step.id):null;
    onToggleStep(activity.id,step.id);
    if(next)setView({activityId:activity.id,single:true,stepId:next});
  }
  function move(delta){setView({activityId:activity.id,single:true,stepId:moveStepView(activity.steps,index,delta)});}
  if (!activity) {
    return null;
  }

  // Count completed checklist entries only; completion does not establish independent performance.
  const completeSteps = activity.steps.filter((step) => step.completed).length;
  const totalSteps = activity.steps.length;

  /** Send a task-linked request without changing step completion or support level. */
  function requestRecovery(action){
    const event=taskRecoveryEvent(activity,action);
    if(event)onSupportRequest?.(event);
  }

  function renderPromptControl(step){return (<label className="prompt-select-label">
                Support used (not a verified observation)
                <select
                  value={step.promptLevel ?? ""}
                  onChange={(event) => onUpdateStepPrompt?.(activity.id, step.id, event.target.value)}
                >
                  <option value="">Not recorded</option>
                  {/* Preserve existing support level choices and stored values. */}
                  {promptOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>);}

  return (
    <div
      className={`inline-steps-panel${single?" af-single-step-active":""}`}
      aria-label={`${activity.label} smaller steps`}
    >
      <div className="inline-steps-header">
        <div>
          <p className="eyebrow">Smaller steps</p>
          <h3>{activity.label}</h3>
        </div>
        <span className="step-progress inline-step-progress" aria-live="polite">
          {completeSteps} of {totalSteps}
        </span>
      </div>

      <p className="field-help">Choose Mark done when you finish a step. Choose Done to undo it.</p>
      {totalSteps>1?<div className="af-step-view-controls" role="group" aria-label="How to show steps">
        <button type="button" className="secondary-button" aria-pressed={single} onClick={()=>setView({activityId:activity.id,single:!single,stepId:activity.steps[index]?.id})}>{single?"Show all steps":"One step at a time"}</button>
        {single?<><button type="button" className="secondary-button" disabled={index===0} onClick={()=>move(-1)}>Previous step</button><span aria-live="polite">Step {index+1} of {totalSteps}</span><button type="button" className="secondary-button" disabled={index===totalSteps-1} onClick={()=>move(1)}>Next step</button></>:null}
      </div>:null}
      {single&&totalSteps>1?<details className="af-step-options"><summary>Step settings</summary><label className="field-help"><input type="checkbox" checked={advance} onChange={event=>setAdvance(event.target.checked)}/> Move to next unfinished step after Mark done</label><p className="field-help">Checklist marks do not confirm independent performance.</p></details>:null}
      {single&&preferences.speech&&totalSteps>0?<div className="af-step-speech" role="group" aria-label="Spoken step instructions">
        <button type="button" className="secondary-button" data-explicit-speech onClick={speakStep}>Read step / repeat</button>
        <button type="button" className="secondary-button" data-explicit-speech onClick={()=>{stopSpeech();setSpeechStatus("Stopped reading.");}}>Stop reading</button>
        <p role="status">{speechStatus}</p>
        <details><summary>Audio options</summary><label><input type="checkbox" checked={allowSystem} onChange={event=>{stopSpeech();setAllowSystem(event.target.checked);if(!event.target.checked)setForceDefault(false);}}/> Allow system voice (may process text online)</label>{allowSystem?<label><input type="checkbox" checked={forceDefault} onChange={event=>{stopSpeech();setForceDefault(event.target.checked);}}/> Prefer browser default voice</label>:null}</details>
      </div>:null}
      <ol className="step-list inline-step-list">
        {/* Render the individualized sequence in saved order, using stable step identities. */}
        {activity.steps.map((step, stepIndex) => (
          <li key={step.id} hidden={single&&stepIndex!==index} className={`step-item ${step.completed ? "is-complete" : ""}`}>
            {single&&shouldShowVisuals(displaySettings)?<div className="af-step-picture"><MemberScene label={step.label} visual={step.visual??step.emoji} className="af-step-picture-art"/></div>:null}
            <div className="inline-step-row">
              {showStepNumbers ? <span className="step-number">{stepIndex + 1}</span> : null}
              {shouldShowVisuals(displaySettings) ? <EmojiPickerButton
                visual={step.visual ?? step.emoji}
                displayVisual={step.completed ? "✅" : undefined}
                label={step.label}
                className="step-visual-picker"
                onChange={(visual) => onUpdateStepVisual?.(activity.id, step.id, visual)}
              /> : null}
              <button
                type="button"
                className="step-button"
                onClick={() => toggleStep(step)}
                aria-label={
                  step.completed
                    ? `Mark step ${stepIndex + 1}, ${step.label}, as not complete`
                    : `Mark step ${stepIndex + 1}, ${step.label}, as complete`
                }
              >
                <span className="step-label">{step.label}</span>
                <span className="step-state">{single&&shouldShowVisuals(displaySettings)?<MemberIllustration name={step.completed?"undo":"yes"}/>:null}<span>{step.completed ? "Done" : "Mark done"}</span></span>
              </button>
            </div>

            {showTimers && step.timerMinutes ? (
              <TimerButton minutes={step.timerMinutes} label={step.label} />
            ) : null}

            {showPromptControls ? (single?<details className="af-step-support-options"><summary>Support used (optional)</summary>{renderPromptControl(step)}</details>:renderPromptControl(step)) : null}
          </li>
        ))}
      </ol>

      {taskBoard}
      {onSupportRequest?<div className="support-choice-group af-task-recovery" role="group" aria-label="Task support choices">
        <h4>Need something different?</h4>
        <p className="field-help">Ask for help, try later or decline. Your checklist will stay as it is.</p>
        <div className="row-actions">
          <button type="button" className="secondary-button" onClick={()=>requestRecovery("help")}>I need help</button>
          <button type="button" className="secondary-button" onClick={()=>requestRecovery("later")}>Try later</button>
          <button type="button" className="secondary-button" onClick={()=>requestRecovery("decline")}>I do not want to do this task</button>
        </div>
      </div>:null}
      {onSupportRequest?<details className="af-task-communication" open={quickTalkOpen} onToggle={event=>{const open=event.currentTarget.open;setQuickTalkOpen(open);if(!open){stopSpeech();setTaskMessage("");setSpeechStatus("");}}}><summary>Talk during this task</summary><p className="field-help">Choose words to show or say. Only Share with staff records this message.</p><div className="row-actions">{["Please show me","I need more time","I need a break","I do not understand"].map(phrase=><button key={phrase} type="button" aria-pressed={taskMessage===phrase} onClick={()=>{stopSpeech();setSpeechStatus("");setTaskMessage(phrase);}}>{phrase}</button>)}</div><p aria-live="polite">{taskMessage||"Choose a message"}</p><div className="row-actions"><button type="button" data-explicit-speech disabled={!taskMessage} onClick={()=>speak(taskMessage)}>Say task message</button><button type="button" data-explicit-speech onClick={()=>{stopSpeech();setSpeechStatus("Stopped speaking.");}}>Stop speaking</button><button type="button" disabled={!taskMessage} onClick={()=>onSupportRequest({type:"board-message",label:taskMessage,activityId:activity.id,activityLabel:activity.label})}>Share task message with staff</button><button type="button" onClick={()=>{stopSpeech();setTaskMessage("");}}>Clear task message</button></div><p role="status">{speechStatus}</p><label><input type="checkbox" checked={allowSystem} onChange={event=>{stopSpeech();setAllowSystem(event.target.checked);if(!event.target.checked)setForceDefault(false);}}/> Allow system voice (may process text online)</label>{allowSystem?<label><input type="checkbox" checked={forceDefault} onChange={event=>{stopSpeech();setForceDefault(event.target.checked);}}/> Prefer browser default voice</label>:null}</details>:null}
      {showHelp?<p className="inline-steps-help">You can finish the steps or close the card without finishing.</p>:null}
    </div>
  );
}
