/** Member-facing step controls with optional single-step layout and spoken instructions. Step completion and support-level edits require explicit action. */
import {useState,useEffect,useRef} from "react";
import {stepViewIndex,moveStepView,memberStepPreferences,stepSpeechText} from "../../../utils/memberStepView.js";
import { shouldShowVisuals } from "../../../data/displaySettings.js";
import EmojiPickerButton from "../../shared/EmojiPickerButton.jsx";
import TimerButton from "../../shared/TimerButton.jsx";
import {taskRecoveryEvent} from "../../../utils/taskRecovery.js";
import MemberIllustration from "../MemberIllustration.jsx";
import {usePresentationSuspended} from "../../../hooks/usePresentationSuspended.js";
import {isPresentationHidden} from "../../../utils/presentationVisibility.js";
import {memberSpeech} from "../../../utils/memberSpeech.js";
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
  suspended = false,
}) {
  const [view,setView]=useState(null);
  const panelRef=useRef(null),boundaryFocus=useRef(null);
  const speechBlocked=usePresentationSuspended(panelRef,suspended,activity?.id);
  const preferences=memberStepPreferences(displaySettings);
  const activeView=view?.activityId===activity?.id?view:null;
  const single=Boolean(activity&&(activeView?.single??preferences.single));
  const index=stepViewIndex(activity?.steps,single?activeView?.stepId:null);
  // A changed saved preference takes effect even after a temporary local view override.
  useEffect(()=>setView(null),[preferences.single]);
  useEffect(()=>{
    const previous=boundaryFocus.current;
    boundaryFocus.current=null;
    if(!previous || (previous.isConnected&&!previous.disabled))return;
    const doc=previous.ownerDocument,active=doc.activeElement;
    if(active===previous||active===doc.body||active===doc.documentElement){
      panelRef.current?.querySelector('.step-list li:not([hidden]) .step-button')?.focus();
    }
  },[index,single,activity?.id]);
  const [speechStatus,setSpeechStatus]=useState("");
  const ownedSpeech=useRef(Symbol("step instructions"));
  function stopSpeech(){memberSpeech.stop(ownedSpeech.current);}
  useEffect(()=>{setSpeechStatus("");return stopSpeech;},[activity?.id,activity?.steps?.[index]?.id,single,preferences.speech,speechBlocked]);
  function speakStep(){
    if(speechBlocked||isPresentationHidden(panelRef.current))return;
    const text=stepSpeechText(activity?.steps?.[index]);
    const status={reading:"Reading step.",finished:"Finished reading.",interrupted:"Reading interrupted. You can repeat the step.",error:"Could not read this step. You can try again or ask for help."};
    if(!memberSpeech.speak(ownedSpeech.current,text,{onStatus:value=>setSpeechStatus(status[value])}))
      setSpeechStatus("Spoken instructions are unavailable. You can read the step or ask for help.");
  }
  // Explicit checklist changes never select a new step, hide the button
  // that the member just used, or prevent immediately undoing the mark.
  function toggleStep(step){
    if(single)setView({activityId:activity.id,single:true,stepId:step.id});
    onToggleStep(activity.id,step.id);
  }
  function move(delta,button){
    const stepId=moveStepView(activity.steps,index,delta);
    const nextIndex=activity.steps.findIndex(step=>step.id===stepId);
    if(button?.ownerDocument.activeElement===button&&((delta<0&&nextIndex===0)||(delta>0&&nextIndex===activity.steps.length-1)))boundaryFocus.current=button;
    setView({activityId:activity.id,single:true,stepId});
  }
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

  return (
    <div
      ref={panelRef}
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

      <p className="field-help">Mark a step done when you finish. Undo if needed. Use Next step when you are ready. Checklist marks do not confirm independent performance.</p>
      {totalSteps>1?<div className="af-step-view-controls" role="group" aria-label="How to show steps">
        <button type="button" className="secondary-button" aria-pressed={single} onClick={()=>setView({activityId:activity.id,single:!single,stepId:activity.steps[index]?.id})}>{single?"Show all steps":"One step at a time"}</button>
        {single?<><button type="button" className="secondary-button" disabled={index===0} onClick={event=>move(-1,event.currentTarget)}>Previous step</button><span aria-live="polite">Step {index+1} of {totalSteps}</span><button type="button" className="secondary-button" disabled={index===totalSteps-1} onClick={event=>move(1,event.currentTarget)}>Next step</button></>:null}
      </div>:null}
      {single&&preferences.speech&&totalSteps>0?<div className="af-step-speech" role="group" aria-label="Spoken step instructions">
        <button type="button" className="secondary-button" data-explicit-speech onClick={speakStep}>Read step / repeat</button>
        <button type="button" className="secondary-button" data-explicit-speech onClick={()=>{stopSpeech();setSpeechStatus("Stopped reading.");}}>Stop reading</button>
        <p role="status">{speechStatus}</p>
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
                renderVisual={visual=><MemberScene label={step.label} visual={visual} className="emoji-picker-visual af-step-cue"/>}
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
              <TimerButton suspended={suspended||(single&&stepIndex!==index)} minutes={step.timerMinutes} label={step.label} />
            ) : null}

            {showPromptControls ? (
              <details className="af-step-support-details" open={!single}>
                <summary>Support details</summary>
              <label className="prompt-select-label">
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
              </label>
              </details>
            ) : null}
          </li>
        ))}
      </ol>

      {onSupportRequest?<div className="support-choice-group af-task-recovery" role="group" aria-label="Task support choices">
        <h4>Need something different?</h4>
        <p className="field-help">Ask for help, try later or decline. Your checklist will stay as it is.</p>
        <div className="row-actions">
          <button type="button" className="secondary-button" onClick={()=>requestRecovery("help")}>I need help</button>
          <button type="button" className="secondary-button" onClick={()=>requestRecovery("later")}>Try later</button>
          <button type="button" className="secondary-button" onClick={()=>requestRecovery("decline")}>I do not want to do this task</button>
        </div>
      </div>:null}
      {showHelp?<p className="inline-steps-help">You can finish the steps or close the card without finishing.</p>:null}
    </div>
  );
}
