/** Audience-specific help disclosure and optional staff search. Only available routes receive navigation shortcuts; no data mutation. */
import {useState} from "react";
import {staffHelp,memberHelp,filterHelp} from "../../data/helpContent.js";
export default function HelpCenter({audience,availableRoutes,onNavigate,onBack}){
 const staff=audience==="staff",[query,setQuery]=useState("");
 const entries=filterHelp(staff?staffHelp:memberHelp,query);
 return <section className="af-help-center" aria-labelledby="af-help-heading">
  <header className="af-page-heading"><div><p className="eyebrow">{staff?"Support":"My help guide"}</p><h2 id="af-help-heading">{staff?"Help & FAQ":"How to use AccessFlow"}</h2><p>{staff?"Find instructions for everyday tasks and settings.":"Choose a question to see what to do."}</p></div>{onBack?<button type="button" className="secondary-button" onClick={onBack}>Back to my day</button>:null}</header>
  {staff?<label>Search instructions <input type="search" placeholder="Try sleep, forms or backup" value={query} onChange={e=>setQuery(e.target.value)}/></label>:null}
  {!entries.length?<p role="status">No matching instructions. Try another search.</p>:null}
  {[...new Set(entries.map(e=>e[0]))].map(group=><section key={group} className="af-help-section"><h3>{group}</h3>
   {entries.filter(e=>e[0]===group).map(([,question,route,action,steps])=><details key={question} className="af-faq-item"><summary>{question}</summary><div className="af-faq-answer"><ol>{steps.map(step=><li key={step}>{step}</li>)}</ol>{route&&availableRoutes.includes(route)?<button type="button" className="secondary-button" onClick={()=>onNavigate(route)}>{action}</button>:null}</div></details>)}
  </section>)}
 </section>;
}
