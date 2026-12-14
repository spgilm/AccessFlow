/** Member route navigation driven by configured available tools. Native buttons expose selected state; navigation does not create documentation records. */
import {useState} from "react";
import MemberIllustration from "./MemberIllustration.jsx";
import {memberRouteArt} from "../../utils/memberIllustration.js";
import {memberNavigationGroups,memberMoreOpen} from "../../utils/memberNavigationLayout.js";
export default function MemberNavigation({tabs,activeTab,onChange,compact=false,symbols={}}){
 const {primary,secondary}=memberNavigationGroups(tabs);
 const [expanded,setExpanded]=useState(false);
 const open=memberMoreOpen(compact,expanded,secondary,activeTab);
 function routeButton(tab){
  return <button key={tab.id} type="button" data-member-route={tab.id} className={activeTab===tab.id?"is-active":""} aria-pressed={activeTab===tab.id} aria-label={tab.label} data-route-symbol={symbols[tab.id]||undefined} onClick={()=>onChange(tab.id)}>{symbols[tab.id]?<MemberIllustration name={memberRouteArt(tab.id)}/>:null}<span className="af-route-label">{tab.label}</span></button>;
 }
 return <nav className={`workflow-tabs af-member-navigation${compact?" af-nav-compact":""}`} aria-label="My tools">
  <div className="af-member-primary-routes" role="group" aria-label="Main tools">{primary.map(routeButton)}</div>
  {secondary.length?<div className="af-member-more">
   {compact?<button type="button" className="af-member-more-toggle" aria-expanded={open} aria-controls="af-member-extra-routes" onClick={()=>setExpanded(!expanded)} disabled={secondary.some(t=>t.id===activeTab)}>{open?"Fewer tools":"More things to do"}</button>:<p className="af-member-more-label">More things to do</p>}
   <div id="af-member-extra-routes" className="af-member-extra-routes" role="group" aria-label="More things to do" hidden={!open}>{secondary.map(routeButton)}</div>
  </div>:null}
 </nav>;
}
