/** Now/next presentation for the selected member's schedule. Shortcuts open configured routes; no completion occurs on navigation. */
import {useEffect,useState} from "react";
import {plannedActivityTime,scheduledReminderRows} from "../../../utils/activityHelpers.js";
import MemberIllustration,{MemberVisual} from "../MemberIllustration.jsx";
import MemberScene from "../MemberScene.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {memberDailyFocus,memberFocusRoutes,dailyFocusInstruction} from "../../../utils/memberDailyFocus.js";
/** A predictable starting point: no automatic completion, request, navigation or report. */
export default function MemberDailyFocus({activities,tabs,displaySettings,onOpenActivity,onNavigate}){
 const {current,next,status}=memberDailyFocus(activities),routes=memberFocusRoutes(tabs);
 const visuals=shouldShowVisuals(displaySettings),instruction=dailyFocusInstruction(current);
 return <section className="af-member-daily-focus" aria-labelledby="af-member-now-heading">
  <h2 id="af-member-now-heading">{status==="ready"?"Now":status==="done"?"All done for now":"No activities planned"}</h2>
  {current?<button type="button" className="af-member-now-action" onClick={()=>onOpenActivity(current.id)} aria-label={"Open activity: "+current.label}>
   {visuals?<MemberScene label={current.label} visual={current.visual??current.emoji} className="af-member-now-visual"/>:null}
   <span className="af-member-now-copy"><strong>{current.label}</strong>{plannedActivityTime(current.plannedStartTime)?<time dateTime={current.plannedStartTime}>{current.plannedStartTime}</time>:null}{instruction?<span className="af-now-instruction">Next step: {instruction.label}</span>:null}<span>Open</span></span><span className="af-member-now-arrow" aria-hidden="true">→</span>
  </button>:<p>{status==="done"?"You can look at your schedule below.":"You can ask for help or look at your schedule below."}</p>}

  {routes.help||routes.talk||routes.calm?<div className="af-member-focus-actions" role="group" aria-label="Get support">
   {routes.help?<button type="button" className="secondary-button" data-art-tone="help" aria-label="I need help" onClick={()=>onNavigate("help")}>{visuals?<MemberIllustration name="help"/>:null}Help</button>:null}
   {routes.talk?<button type="button" className="secondary-button" data-art-tone="board" aria-label="I want to talk" onClick={()=>onNavigate("board")}>{visuals?<MemberIllustration name="talk"/>:null}Talk</button>:null}
   {routes.calm?<button type="button" className="secondary-button" data-art-tone="relax" aria-label="Calm tools" onClick={()=>onNavigate("relax")}>{visuals?<MemberIllustration name="calm"/>:null}Calm</button>:null}
  </div>:null}
  {next?<div className="af-member-next"><strong>Next</strong>{visuals?<MemberVisual visual={next.visual??next.emoji} className="af-member-next-visual"/>:null}<span>{next.label}{plannedActivityTime(next.plannedStartTime)?<> · <time dateTime={next.plannedStartTime}>{next.plannedStartTime}</time></>:null}</span></div>:null}
 </section>;
}

/** Session-only reminders; never sends a notification or wakes a suspended browser. */
export function MemberScheduleReminders({activities,scheduleDate}){
 const [enabled,setEnabled]=useState(false),[now,setNow]=useState(()=>new Date()),[lead,setLead]=useState(5);
 useEffect(()=>{
  if(!enabled)return;
  const refresh=()=>setNow(new Date());refresh();
  const id=window.setInterval(refresh,15000);
  document.addEventListener("visibilitychange",refresh);
  return ()=>{window.clearInterval(id);document.removeEventListener("visibilitychange",refresh);};
 },[enabled]);
 const reminders=enabled?scheduledReminderRows(activities,scheduleDate,now,lead):[];
 if(!activities.some(a=>plannedActivityTime(a.plannedStartTime)))return null;
 return <section className="af-schedule-reminder-region" aria-label="Activity reminders"><details className="af-schedule-reminders"><summary>Activity reminders</summary><label><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> Show upcoming activities here</label>
 <label>Remind me before a planned activity<select value={lead} onChange={event=>setLead(Number(event.target.value))}><option value={0}>At the planned time</option><option value={5}>5 minutes before</option><option value={10}>10 minutes before</option><option value={15}>15 minutes before</option></select></label>
 <p className="field-help">Optional visual reminders only while AccessFlow is open. Your schedule and completion marks stay unchanged.</p>
 </details>
 {enabled?<div className="af-reminder-status" aria-live="polite">{reminders.length?<><strong>Coming up</strong>{reminders.map(r=><p key={r.id}><strong>{r.label}</strong> · {r.time} {r.minutes?"(in "+r.minutes+" min)":"(planned now)"}</p>)}</>:<p>No timed activity coming up in this reminder window.</p>}</div>:null}
 </section>;
}
