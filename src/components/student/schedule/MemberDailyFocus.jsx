/** Now/next presentation for the selected member's schedule. Shortcuts open configured routes; no completion occurs on navigation. */
import MemberIllustration,{MemberVisual} from "../MemberIllustration.jsx";
import MemberScene from "../MemberScene.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {memberDailyFocus,memberFocusRoutes} from "../../../utils/memberDailyFocus.js";
/** A predictable starting point: no automatic completion, request, navigation or report. */
export default function MemberDailyFocus({activities,tabs,displaySettings,onOpenActivity,onNavigate}){
 const {current,next,status}=memberDailyFocus(activities),routes=memberFocusRoutes(tabs);
 const visuals=shouldShowVisuals(displaySettings);
 return <section className="af-member-daily-focus" aria-labelledby="af-member-now-heading">
  <h2 id="af-member-now-heading">{status==="ready"?"Now":status==="done"?"All done for now":"No activities planned"}</h2>
  {current?<button type="button" className="af-member-now-action" onClick={()=>onOpenActivity(current.id)} aria-label={"Open activity: "+current.label}>
   {visuals?<MemberScene label={current.label} visual={current.visual??current.emoji} className="af-member-now-visual"/>:null}
   <span className="af-member-now-copy"><strong>{current.label}</strong><span>Open</span></span><span className="af-member-now-arrow" aria-hidden="true">→</span>
  </button>:<p>{status==="done"?"You can look at your schedule below.":"You can ask for help or look at your schedule below."}</p>}

  {routes.help||routes.talk||routes.calm?<div className="af-member-focus-actions" role="group" aria-label="Get support">
   {routes.help?<button type="button" className="secondary-button" data-art-tone="help" aria-label="I need help" onClick={()=>onNavigate("help")}>{visuals?<MemberIllustration name="help"/>:null}Help</button>:null}
   {routes.talk?<button type="button" className="secondary-button" data-art-tone="board" aria-label="I want to talk" onClick={()=>onNavigate("board")}>{visuals?<MemberIllustration name="talk"/>:null}Talk</button>:null}
   {routes.calm?<button type="button" className="secondary-button" data-art-tone="relax" aria-label="Calm tools" onClick={()=>onNavigate("relax")}>{visuals?<MemberIllustration name="calm"/>:null}Calm</button>:null}
  </div>:null}
  {next?<div className="af-member-next"><strong>Next</strong>{visuals?<MemberVisual visual={next.visual??next.emoji} className="af-member-next-visual"/>:null}<span>{next.label}</span></div>:null}
 </section>;
}
