/** Member-authored activity form. Local task entry and generation feedback are distinct from the parent-owned schedule update. */
import { useEffect,useRef,useState } from "react";
import {previewTaskSteps,suggestedTaskNames,memberStarterTasks} from "../../../services/taskGenerator.js";
import {memberTimedStepDrafts,memberStepIndexAfterRemoval} from "../../../utils/activityHelpers.js";
import MemberScene from "../MemberScene.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {getSpeechRecognitionConstructor} from "../../../utils/speechRecognition.js";



export default function StudentMakeActivity({
  independenceSettings,
  displaySettings,
  onAddActivity,
}) {
  const [customTask, setCustomTask] = useState("");
  const [plannedStartTime,setPlannedStartTime]=useState("");
  const [timerMinutes,setTimerMinutes]=useState("");
  const [customSteps, setCustomSteps] = useState(["", ""]);
  const [stepTimers,setStepTimers]=useState(["",""]);
  const [stepMode,setStepMode]=useState("automatic");
  const [reorderIndex,setReorderIndex]=useState(0);
  const selectedStepIndex=Math.min(reorderIndex,Math.max(0,customSteps.length-1));
  const suggestion=previewTaskSteps(customTask);
  const taskSuggestions=stepMode==="automatic"&&suggestion.kind==="fallback"?suggestedTaskNames(customTask):[];
  useEffect(()=>()=>{const recognition=recognitionRef.current;recognitionRef.current=null;if(recognition){recognition.onresult=null;recognition.onend=null;recognition.onerror=null;recognition.onstart=null;try{recognition.abort();}catch{}}},[]);
  const [dictationError, setDictationError] = useState("");
  const [listeningTarget, setListeningTarget] = useState(null);
  const recognitionRef = useRef(null);

  const canBuild = independenceSettings.studentCanBuildSchedule;
  const canAddCustom = independenceSettings.studentCanAddCustomActivities;

  function updateCustomStep(index, value) {
    setCustomSteps((currentSteps) =>
      currentSteps.map((step, stepIndex) => (stepIndex === index ? value : step))
    );
  }

  function addCustomStep() {
    setCustomSteps((currentSteps) => [...currentSteps, ""]);
    setStepTimers(rows=>[...rows,""]);
  }

  function removeCustomStep(index) {
    setReorderIndex(memberStepIndexAfterRemoval(selectedStepIndex,index,customSteps.length));
    setStepTimers(rows=>rows.filter((_,i)=>i!==index));
    setCustomSteps((currentSteps) =>
      currentSteps.filter((_, stepIndex) => stepIndex !== index)
    );
  }

  function moveCustomStep(delta){
    const next=selectedStepIndex+delta;
    if(next<0||next>=customSteps.length||listeningTarget!==null)return;
    setCustomSteps(rows=>{const copy=[...rows];[copy[selectedStepIndex],copy[next]]=[copy[next],copy[selectedStepIndex]];return copy;});
    setStepTimers(rows=>{const copy=[...rows];[copy[selectedStepIndex],copy[next]]=[copy[next],copy[selectedStepIndex]];return copy;});
    setReorderIndex(next);
  }

  function applyTranscript(target, transcript) {
    if (!transcript) {
      return;
    }

    if (target === "task") {
      setCustomTask(transcript);
      return;
    }

    if (target.startsWith("step-")) {
      const stepIndex = Number(target.replace("step-", ""));

      if (Number.isFinite(stepIndex)) {
        updateCustomStep(stepIndex, transcript);
      }
    }
  }

  function handleDictate(target) {
    const SpeechRecognition = getSpeechRecognitionConstructor();

    if (!SpeechRecognition) {
      setDictationError("Speech input is not supported in this browser. Type the words instead.");
      return;
    }

    if(recognitionRef.current){
      const previous=recognitionRef.current;
      if(listeningTarget===target){try{previous.stop();}catch{setDictationError("Speech input could not stop normally.");recognitionRef.current=null;setListeningTarget(null);}return;}
      recognitionRef.current=null;
      previous.onresult=null;previous.onend=null;previous.onerror=null;previous.onstart=null;
      try{previous.abort();}catch{}
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    setListeningTarget(target);

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      if(recognitionRef.current!==recognition)return;
      setDictationError("");
      setListeningTarget(target);
    };

    recognition.onresult = (event) => {
      if(recognitionRef.current!==recognition)return;
      const transcript = event.results?.[0]?.[0]?.transcript;
      applyTranscript(target, transcript);
    };

    recognition.onerror = () => {
      if(recognitionRef.current!==recognition)return;
      setDictationError("Speech input did not work. Type the words or try again.");
    };

    recognition.onend = () => {
      if(recognitionRef.current!==recognition)return;
      setListeningTarget(null);
      recognitionRef.current = null;
    };

    try{recognition.start();}catch{if(recognitionRef.current===recognition){recognitionRef.current=null;setListeningTarget(null);setDictationError("Speech input could not start. Type the words instead.");}}
  }

  function handleCustomSubmit(event) {
    event.preventDefault();

    const trimmed = customTask.trim();
    const timedSteps=stepMode==="custom"?memberTimedStepDrafts(customSteps,stepTimers):[];
    const stepLabels=timedSteps.map(step=>step.label);

    if (recognitionRef.current || !trimmed || (stepMode==="custom"&&!stepLabels.length)) {
      return;
    }

    onAddActivity({
      type: "custom",
      taskText: trimmed,
      stepLabels,
      stepTimers:timedSteps.map(step=>step.timerMinutes),
      preserveSuggestedVisuals:true,
      plannedStartTime,
      timerMinutes,
    });
    setCustomTask("");
    setPlannedStartTime("");
    setTimerMinutes("");
    setCustomSteps(["", ""]);
    setStepTimers(["",""]);
    setStepMode("automatic");
    setReorderIndex(0);
    setDictationError("");
  }

  if (!canBuild || !canAddCustom) {
    return (
      <section className="panel focused-panel" aria-labelledby="make-disabled-heading">
        <div className="empty-visual" aria-hidden="true">🧭</div>
        <h2 id="make-disabled-heading">Staff makes new activities.</h2>
        <p className="field-help">Ask staff to add or change choices.</p>
      </section>
    );
  }

  return (
    <section className="panel focused-panel student-make-screen" aria-labelledby="student-make-heading">
      <div className="focus-header">
        <p className="eyebrow">Make</p>
        <h2 id="student-make-heading">Make my own activity</h2>
        <p>Create an activity and the smaller steps.</p>
      </div>

      <form className="student-step-builder" onSubmit={handleCustomSubmit}>
        {!customTask.trim()&&stepMode==="automatic"?<div className="af-starter-activities" role="group" aria-label="Choose a familiar activity"><h3>Choose an activity</h3><div className="af-starter-grid">{memberStarterTasks(displaySettings?.reducedChoiceMode===true).map(task=><button type="button" key={task.taskText} aria-label={task.taskText} disabled={listeningTarget!==null} onClick={()=>setCustomTask(task.taskText)}>{shouldShowVisuals(displaySettings)?<MemberScene label={task.taskText} visual={task.emoji}/>:null}<span>{task.taskText}</span></button>)}</div></div>:null}

        <label>
          Activity
          <div className="speech-input-row">
            <input
              type="text"
              value={customTask}
              placeholder="Example: make a snack"
              onChange={(event) => setCustomTask(event.target.value)}
            />
            <button
              type="button"
              className="dictate-button mic-button"
              onClick={() => handleDictate("task")}
              aria-label={listeningTarget === "task" ? "Stop dictating activity" : "Dictate activity"}
              title={listeningTarget === "task" ? "Stop dictating activity" : "Dictate activity"}
              aria-pressed={listeningTarget === "task"}
            >
              {listeningTarget === "task" ? "■" : "🎙️"}
            </button>
          </div>
        </label>

        {taskSuggestions.length?<div className="af-task-name-suggestions" role="group" aria-label="Suggested activities"><p>Did you mean?</p><div className="row-actions">{taskSuggestions.map(task=><button key={task.taskText} type="button" aria-label={task.taskText} disabled={listeningTarget!==null} onClick={()=>setCustomTask(task.taskText)}>{shouldShowVisuals(displaySettings)?<span aria-hidden="true">{task.emoji} </span>:null}{task.taskText}</button>)}</div></div>:null}
        <details className="af-activity-time-options"><summary>Set a time or timer (optional)</summary><label>Planned start time (optional)<input type="time" value={plannedStartTime} onChange={event=>setPlannedStartTime(event.target.value)}/></label>
        <label>Activity timer (optional)<select value={timerMinutes} onChange={event=>setTimerMinutes(event.target.value)}><option value="">No timer</option>{[1,2,3,5,10,15,20,30,45,60,90,120].map(minutes=><option key={minutes} value={minutes}>{minutes} min</option>)}</select></label></details>
        <div className="row-actions" role="group" aria-label="How to make smaller steps">
          <button type="button" disabled={listeningTarget!==null} aria-pressed={stepMode==="automatic"} onClick={()=>setStepMode("automatic")}>Suggest steps</button>
          <button type="button" disabled={listeningTarget!==null} aria-pressed={stepMode==="custom"} onClick={()=>setStepMode("custom")}>My own steps</button>
        </div>
        {stepMode==="automatic"?<div className="student-made-steps af-suggested-steps" aria-label="Suggested smaller steps">
          <h3>Suggested steps</h3>
          {suggestion.steps.length?<><p className="field-help">{suggestion.kind==="fallback"?"General starting steps. Change them to suit your task.":"Suggested routine. Check that it suits you."}</p>
          <ol>{suggestion.steps.map((step,index)=><li key={index} className="af-suggested-step">{shouldShowVisuals(displaySettings)?<MemberScene label={step.label} visual={step.emoji} className="af-suggested-step-art"/>:null}<span>{step.label}</span></li>)}</ol>
          <button type="button" className="secondary-button" disabled={listeningTarget!==null} onClick={()=>{setCustomSteps(suggestion.steps.map(step=>step.label));setStepTimers(suggestion.steps.map(()=>""));setReorderIndex(0);setStepMode("custom");}}>Edit suggested steps</button></>:<p>Enter an activity to see smaller steps.</p>}
        </div>:<div className="student-made-steps" aria-label="Student-created smaller steps">
          <div className="section-heading-row compact-heading-row">
            <h3>Smaller steps</h3>
            <button type="button" className="secondary-button" disabled={listeningTarget!==null} onClick={addCustomStep}>
              Add step
            </button>
          </div>

          {customSteps.map((step, index) => {
            const target = `step-${index}`;

            return (
              <div key={`custom-step-${index}`} className="student-made-step-row">
                <span className="step-number">{index + 1}</span>
                <input
                  type="text"
                  value={step}
                  aria-label={`Step ${index + 1}`}
                  placeholder={`Step ${index + 1}`}
                  onChange={(event) => updateCustomStep(index, event.target.value)}
                />
                <button
                  type="button"
                  className="dictate-button mic-button"
                  onClick={() => handleDictate(target)}
                  aria-label={listeningTarget === target ? `Stop dictating step ${index + 1}` : `Dictate step ${index + 1}`}
                  title={listeningTarget === target ? `Stop dictating step ${index + 1}` : `Dictate step ${index + 1}`}
                  aria-pressed={listeningTarget === target}
                >
                  {listeningTarget === target ? "■" : "🎙️"}
                </button>
                <label className="af-step-timer-draft">Step {index+1} timer (optional)<select value={stepTimers[index]??""} onChange={event=>setStepTimers(rows=>rows.map((value,i)=>i===index?event.target.value:value))}><option value="">No timer</option>{[1,2,3,5,10,15,20,30,45,60,90,120].map(minutes=><option key={minutes} value={minutes}>{minutes} min</option>)}</select></label>
                {customSteps.length > 1 ? (
                  <button
                    type="button"
                    className="small-danger-button"
                    disabled={listeningTarget!==null}
                    onClick={() => removeCustomStep(index)}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            );
          })}
          {customSteps.length>1?<details className="af-step-reorder"><summary>Change step order</summary><label>Step to move<select value={selectedStepIndex} onChange={event=>setReorderIndex(Number(event.target.value))}>{customSteps.map((step,index)=><option key={index} value={index}>{index+1}. {step||"Empty step"}</option>)}</select></label><div className="row-actions"><button type="button" disabled={selectedStepIndex===0||listeningTarget!==null} onClick={()=>moveCustomStep(-1)}>Move earlier</button><button type="button" disabled={selectedStepIndex===customSteps.length-1||listeningTarget!==null} onClick={()=>moveCustomStep(1)}>Move later</button></div></details>:null}
        </div>}

        {dictationError ? (
          <p className="form-error" role="alert">
            {dictationError}
          </p>
        ) : null}

        <button type="submit" className="primary-wide-button" disabled={listeningTarget!==null||!customTask.trim()||(stepMode==="custom"&&!customSteps.some(step=>step.trim()))}>
          Add to my schedule
        </button>
        <p className="field-help">
          Staff can review this later and save it to Student Choices.
        </p>
      </form>
    </section>
  );
}
