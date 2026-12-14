/** Fictional staff training workspace. Training content, assignments and attempts are distinct from member care records and do not constitute professional certification. */
import { useState } from "react";
import TrainingAssignments from "./TrainingAssignments.jsx";
import { deploymentMode } from "../../../utils/deploymentMode.js";
import { createId } from "../../../utils/formatters.js";
import { sampleModule, emptyTraining, normalizeTraining, validateModule, publishModule, createAttempt, appendAttempt } from "../../../utils/training.js";

const blankQuestion=()=>({prompt:"",options:["","",""],correct:0});
const blankModule=()=>({id:createId("training"),version:1,title:"",instructions:"",videoUrl:"",passPercent:80,questions:[blankQuestion(),blankQuestion()]});

function ModuleBuilder({onPublish}) {
  const [draft,setDraft]=useState(blankModule),[message,setMessage]=useState("");
  const patch=values=>setDraft(current=>({...current,...values}));
  function question(index,values){
    setDraft(current=>({...current,questions:current.questions.map((q,i)=>i===index?{...q,...values}:q)}));
  }
  return <details className="af-training-builder">
    <summary>Create a training module</summary>
    <form className="af-training-form" onSubmit={event=>{
      event.preventDefault();
      try {const module=validateModule(draft);onPublish(module);setDraft(blankModule());setMessage("Module published.");}
      catch(error){setMessage(error.message);}
    }}>
      <p>Write instructions and 2–10 multiple-choice questions. Video links open externally; AccessFlow does not host or track playback.</p>
      <label>Module title <input required maxLength={120} value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
      <label>Training instructions <textarea required maxLength={3000} value={draft.instructions} onChange={e=>patch({instructions:e.target.value})}/></label>
      <label>External HTTPS video link (optional) <input type="url" maxLength={2000} value={draft.videoUrl} onChange={e=>patch({videoUrl:e.target.value})}/></label>
      <label>Passing mark (%) <input type="number" min="1" max="100" required value={draft.passPercent} onChange={e=>patch({passPercent:Number(e.target.value)})}/></label>
      {draft.questions.map((q,i)=><fieldset key={i}>
        <legend>Question {i+1}</legend>
        <label>Question text <input required maxLength={300} value={q.prompt} onChange={e=>question(i,{prompt:e.target.value})}/></label>
        {q.options.map((option,j)=><label key={j}>Answer {j+1} <input required maxLength={200} value={option} onChange={e=>question(i,{options:q.options.map((o,k)=>k===j?e.target.value:o)})}/></label>)}
        <label>Correct answer <select value={q.correct} onChange={e=>question(i,{correct:Number(e.target.value)})}>{q.options.map((_,j)=><option key={j} value={j}>Answer {j+1}</option>)}</select></label>
        <button type="button" className="secondary-button" disabled={draft.questions.length<=2} onClick={()=>patch({questions:draft.questions.filter((_,j)=>j!==i)})}>Remove question</button>
      </fieldset>)}
      <div className="row-actions">
        <button type="button" className="secondary-button" disabled={draft.questions.length>=10} onClick={()=>patch({questions:[...draft.questions,blankQuestion()]})}>Add question</button>
        <button type="submit" className="secondary-button">Publish module</button>
      </div>
      {message?<p role="status">{message}</p>:null}
    </form>
  </details>;
}
function Assessment({module,onAttempt}) {
  const [participant,setParticipant]=useState("Demo staff");
  const [answers,setAnswers]=useState(()=>module.questions.map(()=>null));
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");
  return <section className="panel af-training-assessment" aria-labelledby="af-training-module-title">
    <h3 id="af-training-module-title">{module.title}</h3>
    <p>{module.instructions}</p>
    {module.videoUrl?<p><a href={module.videoUrl} target="_blank" rel="noopener noreferrer">Open training video (new tab)</a></p>:null}
    <p>Passing mark: {module.passPercent}% · {module.questions.length} questions</p>
    <form className="af-training-form" onSubmit={event=>{
      event.preventDefault();
      if(result)return;
      try {
        const input={id:createId("attempt"),participant,answers,completedAt:Date.now()};
        const attempt=createAttempt(module,input);
        onAttempt(input);setResult(attempt);setError("");
      }catch(e){setError(e.message);}
    }}>
      <label>Fictional staff name or alias <input required maxLength={80} disabled={Boolean(result)} value={participant} onChange={e=>setParticipant(e.target.value)}/></label>
      {module.questions.map((q,i)=><fieldset key={i} disabled={Boolean(result)}>
        <legend>{i+1}. {q.prompt}</legend>
        {q.options.map((option,j)=><label className="af-training-option" key={j}>
          <input type="radio" name={"training-question-"+i} required checked={answers[i]===j} onChange={()=>setAnswers(previous=>previous.map((value,k)=>k===i?j:value))}/><span>{option}</span>
        </label>)}
        {result?<p>{answers[i]===q.correct?"Correct":"Review: "+q.options[q.correct]}</p>:null}
      </fieldset>)}
      {result?<div role="status" className="af-training-result">
        <strong>{result.passed?"Assessment passed":"Assessment not passed"}</strong>
        <p>{result.correct} of {result.total} correct ({(result.correct/result.total*100).toFixed(1)}%). This does not verify attendance or practical competency.</p>
        <button type="button" className="secondary-button" onClick={()=>{setAnswers(module.questions.map(()=>null));setResult(null);}}>Try again</button>
      </div>:<button type="submit" className="secondary-button" disabled={answers.some(a=>a===null)}>Submit assessment</button>}
      {error?<p role="alert">{error}</p>:null}
    </form>
  </section>;
}
function DemoTraining({state,setRaw}) {
  const modules=[sampleModule,...state.modules];
  const [moduleKey,setModuleKey]=useState(sampleModule.id+":1");
  const [resetVersion,setResetVersion]=useState(0);
  const module=modules.find(m=>m.id+":"+m.version===moduleKey)??sampleModule;
  return <section className="af-training-page" aria-label="Staff training">
    <div className="focus-header"><p className="eyebrow">Staff development</p><h2>Training & assessments</h2><p>Practice a knowledge check or create a fictional training module.</p></div>
    <p className="field-help">Demo only. Use fictional staff aliases. Modules and attempts stay in this browser, separately from member backups. No video hosting, verified identity or official certification.</p>
    <label>Training module <select value={moduleKey} onChange={e=>setModuleKey(e.target.value)}>{modules.map(m=><option key={m.id+":"+m.version} value={m.id+":"+m.version}>{m.title} (v{m.version})</option>)}</select></label>
    <TrainingAssignments modules={modules} selectedModule={module} assignments={state.assignments} attempts={state.attempts} onAssign={row=>setRaw(current=>{const s=normalizeTraining(current);return {...s,assignments:[...s.assignments,row]};})} onCancel={id=>setRaw(current=>{const s=normalizeTraining(current);return {...s,assignments:s.assignments.map(row=>row.id===id?{...row,cancelledAt:Date.now()}:row)};})}/>
    <Assessment key={moduleKey+":"+resetVersion} module={module} onAttempt={input=>setRaw(current=>appendAttempt(normalizeTraining(current),module,input))}/>
    <ModuleBuilder key={resetVersion} onPublish={candidate=>{setRaw(current=>publishModule(normalizeTraining(current),candidate));setModuleKey(candidate.id+":"+candidate.version);}}/>
    <details><summary>Assessment history ({state.attempts.length})</summary>
      {!state.attempts.length?<p>No attempts yet.</p>:<ul className="af-training-history">{state.attempts.slice().reverse().map(a=><li key={a.id}>
        <strong>{modules.find(m=>m.id===a.moduleId&&m.version===a.moduleVersion)?.title} · v{a.moduleVersion}</strong>
        <span>{a.participant} · {a.correct}/{a.total} · {a.passed?"Passed":"Not passed"} · {new Date(a.completedAt).toLocaleString()}</span>
      </li>)}</ul>}
    </details>
    <details><summary>Demo training data</summary><p>Clear custom modules, assignments and attempts from this browser. The sample lesson remains.</p>
      <button type="button" className="secondary-button" onClick={()=>{if(window.confirm("Clear all fictional training modules, assignments and assessment history?")){setRaw(emptyTraining());setModuleKey(sampleModule.id+":1");setResetVersion(v=>v+1);}}}>Reset training data</button>
    </details>
  </section>;
}
export default function TrainingPanel({state,setRaw}){
  return deploymentMode==="demo"?<DemoTraining state={state} setRaw={setRaw}/>:<section className="panel"><h2>Training & assessments</h2><p>Available in the public fictional demo. Authenticated training requires separate staff identity, authorization and persistent records.</p></section>;
}
