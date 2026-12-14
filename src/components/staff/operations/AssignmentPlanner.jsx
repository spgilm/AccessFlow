/** Fictional staff assignment planning interface. Local filters and entry drafts are separate from persisted assignment rows; add and cancel actions use parent callbacks. */
import {useState} from "react";
import {createId} from "../../../utils/formatters.js";
import {weeklyAssignments,assignmentConflicts} from "../../../utils/assignmentPlanning.js";
import {planningTrainingReview} from "../../../utils/trainingAssignments.js";

export default function AssignmentPlanner({profiles,selectedProfileId,rows,trainingModules,trainingAssignments,trainingAttempts,onAdd,onCancel}){
  const [alias,setAlias]=useState("Demo staff");
  const [memberId,setMemberId]=useState(selectedProfileId??"");
  const [task,setTask]=useState("Direct support");
  const [start,setStart]=useState("");
  const [end,setEnd]=useState("");
  const [weeks,setWeeks]=useState(1);
  const [trainingKey,setTrainingKey]=useState("");
  const [filter,setFilter]=useState("upcoming");
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const now=Date.now();
  const visible=rows.filter(row=>filter==="all"||(row.cancelledAt===null&&row.endAt>now)).slice().sort((a,b)=>a.startAt-b.startAt);
  function submit(event){
    event.preventDefault();
    try{
      if(!profiles.some(p=>p.id===memberId))throw Error("Choose an existing fictional member.");
      const module=trainingModules.find(m=>m.id+":"+m.version===trainingKey);
      if(trainingKey&&!module)throw Error("Select an available training module.");
      const trainingRequirement=module?{moduleId:module.id,moduleVersion:module.version}:null;
      const additions=weeklyAssignments({memberId,alias,task,trainingRequirement,startAt:new Date(start).getTime(),endAt:new Date(end).getTime()},weeks,()=>createId("shift"));
      if(additions[0].startAt<now)throw Error("Choose a future start time.");
      const conflictCount=additions.filter(row=>assignmentConflicts(rows,row).length).length;
      onAdd(additions);
      setError("");setMessage(additions.length+" planned assignment(s) saved."+ (conflictCount?" "+conflictCount+" have overlapping times; review the warnings.":""));
    }catch(e){setError(e.message);setMessage("");}
  }
  return <section className="af-task-section af-assignment-page" aria-labelledby="af-assignment-title">
    <header className="focus-header"><p className="eyebrow">Daily work</p><h2 id="af-assignment-title">Staff assignments</h2><p>Plan future support and review overlapping assignments.</p></header>
    <p className="field-help">Fictional planning only. Local device time. Shared staff support may be intentional; an overlap is a warning, not a staffing ratio assessment. Training checks are advisory and do not establish professional qualification. Plans do not verify attendance.</p>
    <form className="af-task-section af-assignment-form" onSubmit={submit}>
      <h3>Plan an assignment</h3>
      <div className="af-adaptive-fields">
        <label>Fictional staff alias<input required maxLength={80} value={alias} onChange={e=>setAlias(e.target.value)}/></label>
        <label>Member<select required value={memberId} onChange={e=>setMemberId(e.target.value)}><option value="">Select member</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label>Support responsibility<input required maxLength={120} value={task} onChange={e=>setTask(e.target.value)}/></label>
        <label>Starts<input required type="datetime-local" value={start} onChange={e=>setStart(e.target.value)}/></label>
        <label>Ends<input required type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)}/></label>
        <label>Weekly occurrences<select value={weeks} onChange={e=>setWeeks(Number(e.target.value))}>{Array.from({length:8},(_,i)=><option key={i+1} value={i+1}>{i+1===1?"One time":i+1+" weeks"}</option>)}</select></label>
        <label>Required training (optional)<select value={trainingKey} onChange={e=>setTrainingKey(e.target.value)}><option value="">No training requirement</option>{trainingModules.map(m=><option key={m.id+":"+m.version} value={m.id+":"+m.version}>{m.title} (v{m.version})</option>)}</select></label>
      </div>
      <button type="submit" className="primary-wide-button">Save planned assignment</button>
      {message?<p role="status">{message}</p>:null}{error?<p role="alert">{error}</p>:null}
    </form>
    <label>Show<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="upcoming">Upcoming / in progress</option><option value="all">All planned and cancelled</option></select></label>
    {!visible.length?<p>No assignments in this view.</p>:<ul className="af-training-history">{visible.map(row=>{
      const conflicts=assignmentConflicts(rows,row);
      const training=planningTrainingReview(row,trainingAssignments,trainingAttempts,now);
      return <li key={row.id}><strong>{row.alias} · {profiles.find(p=>p.id===row.memberId)?.name??"Member unavailable"}</strong>
        <span>{row.task}</span><span>{new Date(row.startAt).toLocaleString()} – {new Date(row.endAt).toLocaleString()}</span>
        <span>{row.cancelledAt!==null?"Cancelled":row.endAt<=now?"Past plan":row.startAt<=now?"Current plan":"Upcoming plan"}</span>
        {training?<p className="field-help">{trainingModules.find(m=>m.id===row.trainingRequirement.moduleId&&m.version===row.trainingRequirement.moduleVersion)?.title??"Unavailable training version"}: {training}. Knowledge check only; not competency certification.</p>:null}
        {conflicts.length?<p role="status">Overlapping staff time: {conflicts.length} other plan(s). Review coverage.</p>:null}
        {row.cancelledAt===null&&row.endAt>now?<button type="button" className="secondary-button" onClick={()=>onCancel(row.id)}>Cancel plan</button>:null}
      </li>;
    })}</ul>}
  </section>;
}
