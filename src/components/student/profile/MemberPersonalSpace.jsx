/** Optional personal-space route. Displays configured preferences, goals,
 * check-ins and reward choices. Records remain owned by the parent; callbacks
 * represent explicit member actions. No play or progress state is stored here.
 */
import {useState} from "react";
import {Options} from "../games/PlayWorldControls.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import StudentAboutMePanel from "./StudentAboutMePanel.jsx";
import StudentCheckInPanel from "./StudentCheckInPanel.jsx";
import StudentRewardPanel from "./StudentRewardPanel.jsx";
import MemberGoalsPanel from "./MemberGoalsPanel.jsx";
import ProgressSummary from "../../shared/ProgressSummary.jsx";

/** A fictional, member-directed avatar preview. No identity inference, storage or staff callback. */
export function MyPlace({displaySettings}){
 const [color,setColor]=useState("blue"),[accessory,setAccessory]=useState("none");
 const visuals=shouldShowVisuals(displaySettings),reduced=displaySettings?.reducedChoiceMode===true;
 const palette=[{id:"blue",label:"Blue",fill:"#76B8EC"},{id:"green",label:"Green",fill:"#83C5A0"},{id:"purple",label:"Purple",fill:"#BBA3E5"}];
 const accessories=[{id:"none",label:"No accessory"},{id:"glasses",label:"Glasses"},{id:"headphones",label:"Headphones"}];
 return <details className="af-play-lab af-my-place">
  <summary>My place · Make a character</summary>
  <div className="af-world-game">
   <p>Choose a look just for fun. Your character resets when you leave this screen.</p>
   <div className="af-world-stage" data-avatar-color={color} data-avatar-accessory={accessory}>
    {visuals?<svg aria-hidden="true" focusable="false" viewBox="0 0 160 160" className="af-place-avatar">
      <rect x="4" y="4" width="152" height="152" rx="26" fill={palette.find(item=>item.id===color).fill}/>
      <path d="M28 145V133Q28 105 80 105Q132 105 132 133V145" fill="#203958" stroke="#203958" strokeWidth="3"/>
      <circle cx="80" cy="67" r="37" fill="#E9C5A3" stroke="#203958" strokeWidth="3"/>
      <path d="M43 58Q43 21 80 25Q115 23 117 58Q97 43 83 43Q63 55 43 58Z" fill="#493B38" stroke="#203958" strokeWidth="3"/>
      <circle cx="66" cy="69" r="3" fill="#203958"/><circle cx="94" cy="69" r="3" fill="#203958"/>
      <path d="M71 87Q80 93 89 87" fill="none" stroke="#203958" strokeWidth="3" strokeLinecap="round"/>
      {accessory==="glasses"?<g fill="none" stroke="#203958" strokeWidth="4"><rect x="53" y="60" width="25" height="19" rx="6"/><rect x="82" y="60" width="25" height="19" rx="6"/><path d="M78 67H82"/></g>:null}
      {accessory==="headphones"?<g fill="#203958" stroke="#203958" strokeWidth="5"><path d="M39 67V56A41 41 0 0 1 121 56V67" fill="none"/><rect x="31" y="65" width="15" height="25" rx="6"/><rect x="114" y="65" width="15" height="25" rx="6"/></g>:null}
    </svg>:null}
    <p role="status">{palette.find(item=>item.id===color).label} · {accessories.find(item=>item.id===accessory).label}</p>
   </div>
   <h4>Background</h4>
   <div role="group" aria-label="Character background"><Options items={palette} reduced={reduced} render={item=><button type="button" key={item.id} aria-pressed={color===item.id} onClick={()=>setColor(item.id)}>{visuals?<span className="af-scene-swatch" style={{background:item.fill}} aria-hidden="true"/>:null}{item.label}</button>}/></div>
   <h4>Accessory</h4>
   <div role="group" aria-label="Character accessory"><Options items={accessories} reduced={reduced} render={item=><button type="button" key={item.id} aria-pressed={accessory===item.id} onClick={()=>setAccessory(item.id)}>{item.label}</button>}/></div>
   <div className="af-world-actions"><button type="button" onClick={()=>{setColor("blue");setAccessory("none");}}>Start over</button></div>
  </div>
 </details>;
}

export default function MemberPersonalSpace({profile,aboutMeProfile,displaySettings,onRecordCheckIn,reinforcementSettings,onRequestReward,activities}){
 return (
 <section className="student-tab-screen student-profile-screen" aria-labelledby="student-profile-heading">
          <div className="focus-header compact-focus-header">
            <h2 id="student-profile-heading">My space</h2>
            <p>Things that matter to me and support I can choose.</p>
          </div>

          {displaySettings?.showAboutMePanel !== false ? (
            <>
            <MyPlace key={profile?.id} displaySettings={displaySettings}/>
            <StudentAboutMePanel
              profile={profile}
              aboutMeProfile={aboutMeProfile}
              displaySettings={displaySettings}
            />
            </>
          ) : null}

          {displaySettings?.showCheckIn !== false ? (
            <StudentCheckInPanel onRecordCheckIn={onRecordCheckIn} displaySettings={displaySettings}/>
          ) : null}

          {displaySettings?.showRewardBoard !== false ? (
            <StudentRewardPanel
              displaySettings={displaySettings}
              reinforcementSettings={reinforcementSettings}
              onRequestReward={onRequestReward}
            />
          ) : null}

          {displaySettings?.showProgress !== false ? <MemberGoalsPanel profile={profile} displaySettings={displaySettings}/>:null}
          {displaySettings?.showProgress !== false ? (
            <ProgressSummary activities={activities} />
          ) : null}
        </section>
 );
}
