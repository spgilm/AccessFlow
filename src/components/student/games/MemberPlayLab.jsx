/** Play hub for optional worlds. Profile-keyed by the parent; no persistent play records. */
import {useEffect,useRef,useState} from "react";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {ExtraPlayWorld,extraWorlds} from "./ExtraPlayWorld.jsx";
import MemberIllustration from "../MemberIllustration.jsx";
import {Shop,Garden,Mosaic} from "./CorePlayWorlds.jsx";
const worlds=[{id:"shop",label:"My shop",art:"shopping"},{id:"garden",label:"My garden",art:"sunflower"},{id:"mosaic",label:"Make a picture",art:"mosaic"}];
/** Render decorative art only when the member allows visuals. */
function Picture({art,visuals}){return visuals?<MemberIllustration name={art}/>:null;}
/** Own the selected world and restore focus to the launch control on voluntary exit. */
export default function MemberPlayLab({displaySettings}){
 const [world,setWorld]=useState(null),[more,setMore]=useState(false),[page,setPage]=useState(0),heading=useRef(null),launch=useRef(null),returnId=useRef(null);
 const visuals=shouldShowVisuals(displaySettings),reduced=displaySettings?.reducedChoiceMode===true;
 useEffect(()=>{if(world)heading.current?.focus();else if(returnId.current){launch.current?.querySelector('[data-world="'+returnId.current+'"]')?.focus();returnId.current=null;}},[world]);
 return <section className="af-play-lab" aria-label="Play worlds" data-active-world={world??"none"}>
 {!world?<div ref={launch} className="af-world-launch"><h3>Play worlds</h3><div className="af-world-picker">{worlds.map(w=><button key={w.id} type="button" data-world={w.id} onClick={()=>{returnId.current=w.id;setWorld(w.id);}}><Picture art={w.art} visuals={visuals}/><span>{w.label}</span></button>)}</div><button type="button" className="af-more-worlds" aria-expanded={more} onClick={()=>setMore(v=>!v)}>{more?"Fewer worlds":"More play worlds"}</button>{more?<><div className="af-extra-world-picker af-world-picker">{extraWorlds.slice(reduced?page*2:0,reduced?page*2+2:extraWorlds.length).map(w=><button key={w.id} type="button" data-world={w.id} onClick={()=>{returnId.current=w.id;setWorld(w.id);}}><Picture art={w.art} visuals={visuals}/><span>{w.label}</span></button>)}</div>{reduced?<button type="button" onClick={()=>setPage(p=>(p+1)%Math.ceil(extraWorlds.length/2))}>Next worlds</button>:null}</>:null}</div>:<>
 <div className="af-world-header"><h3 tabIndex={-1} ref={heading}>{[...worlds,...extraWorlds].find(w=>w.id===world)?.label}</h3><button type="button" className="af-world-back" onClick={()=>setWorld(null)}>Back</button></div>
 <p className="af-world-caption">Just for fun · Nothing saved</p>
 {world==="shop"?<Shop visuals={visuals} reduced={reduced}/>:world==="garden"?<Garden visuals={visuals}/>:world==="mosaic"?<Mosaic visuals={visuals} reduced={reduced}/>:<ExtraPlayWorld key={world} world={world} visuals={visuals} reduced={reduced}/>}
 </>}
 </section>;
}
