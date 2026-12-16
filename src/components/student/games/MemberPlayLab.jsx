/** Play hub for all twelve optional worlds. Profile-keyed by the parent; no persistent play records. */
import {useEffect,useReducer,useRef,useState} from "react";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {practiceTopicPage} from "../../../utils/memberPractice.js";
import {ExtraPlayWorld,extraWorlds} from "./ExtraPlayWorld.jsx";
import MemberIllustration from "../MemberIllustration.jsx";
import {PlayTogetherControls,Options,Tile,ReadPlayPrompt} from "./PlayWorldControls.jsx";
import {neighborhoodPlaces,neighborhoodTravel,initialNeighborhood,neighborhoodAction} from "../../../utils/extraPlayWorlds.js";
import {SHOP_BUDGET,shopItems,initialShop,shopTotal,shopAction,initialGarden,gardenAction,plants,initialMosaic,mosaicAction,mosaicShapes} from "../../../utils/memberPlayLab.js";
const worlds=[{id:"shop",label:"My shop",art:"shopping"},{id:"garden",label:"My garden",art:"sunflower"},{id:"mosaic",label:"Make a picture",art:"mosaic"}];
const allWorlds=[...worlds,...extraWorlds];
const names={sunflower:"Sunflower",tulip:"Tulip",star:"Star",heart:"Heart",circle:"Circle",erase:"Erase"};
const bedName=bed=>!bed.plant?"Empty pot":bed.stage===1?"Seed":bed.stage===2?"Sprout":names[bed.plant];
/** Render decorative artwork only when the member's visual preference allows it. */
function Picture({art,visuals}){return visuals?<MemberIllustration name={art}/>:null;}
/** Native button with a meaningful name, optional selection state and disabled state. */
function Action({art,visuals,label,onClick,disabled=false,pressed,ariaLabel}){
 return <button type="button" disabled={disabled} aria-pressed={pressed} aria-label={ariaLabel??label} onClick={onClick}><Picture art={art} visuals={visuals}/><span>{label}</span></button>;
}
/** Maintain a pretend basket within a fixed budget; quantities and totals are reducer-derived. */
function Shop({visuals,reduced}){
 const [state,dispatch]=useReducer(shopAction,undefined,initialShop),[page,setPage]=useState(0);
 const total=shopTotal(state),left=SHOP_BUDGET-total;
 const items=reduced?shopItems.slice(page*2,page*2+2):shopItems;
 return <div className="af-world-game af-shop">
 <div className="af-world-balance" role="status"><span><Picture art="money" visuals={visuals}/>Money <strong>${left}</strong></span><span><Picture art="shopping" visuals={visuals}/>Basket <strong>${total}</strong></span></div>
 {state.paid?<div className="af-world-result"><Picture art="yes" visuals={visuals}/><h4>Shopping done!</h4><p>Change: ${left}</p><button type="button" onClick={()=>{dispatch({type:"reset"});setPage(0);}}>Shop again</button></div>:<>
 <div className="af-world-tiles af-shop-items" role="group" aria-label="Shop items">{items.map(item=><Action key={item.id} art={item.art} visuals={visuals} label={item.label+" $"+item.price} ariaLabel={"Add "+item.label+" for $"+item.price} disabled={item.price>left} onClick={()=>dispatch({type:"add",id:item.id})}/>)}</div>
 {reduced?<button type="button" onClick={()=>setPage(p=>1-p)}>More food</button>:null}
 <div className="af-shop-basket" aria-label="Your basket"><h4>Your basket</h4>{state.basket.length?<div className="af-world-tiles">{shopItems.filter(i=>state.basket.includes(i.id)).map(i=><Action key={i.id} art={i.art} visuals={visuals} label={i.label+" × "+state.basket.filter(id=>id===i.id).length+" −"} ariaLabel={"Remove one "+i.label} onClick={()=>dispatch({type:"remove",id:i.id})}/>)}</div>:<p>Choose food.</p>}</div>
 <div className="af-world-actions"><Action art="money" visuals={visuals} label="Pay" disabled={!state.basket.length} onClick={()=>dispatch({type:"pay"})}/><Action art="undo" visuals={visuals} label="Start over" onClick={()=>dispatch({type:"reset"})}/></div></>}
 </div>;
}
/** Model three independently selectable pots; growth occurs only on explicit watering. */
function Garden({visuals}){
 const [beds,dispatch]=useReducer(gardenAction,undefined,initialGarden),[selected,setSelected]=useState(0);
 const bed=beds[selected];
 return <div className="af-world-game af-garden">
 <div className="af-world-tiles af-garden-pots" role="group" aria-label="Garden pots">{beds.map((b,i)=><Action key={i} visuals={visuals} art={!b.plant?"pot":b.stage===1?"seed":b.stage===2?"sprout":b.plant} label={bedName(b)} ariaLabel={"Pot "+(i+1)+": "+bedName(b)} pressed={selected===i} onClick={()=>setSelected(i)}/>)}</div>
 <p role="status">Pot {selected+1}: {bedName(bed)}</p>
 <div className="af-world-tiles af-garden-tools">{!bed.plant?plants.map(p=><Action key={p} art={p} visuals={visuals} label={"Plant "+names[p]} onClick={()=>dispatch({type:"plant",plant:p,index:selected})}/>):<><Action art="watering" visuals={visuals} label="Water" disabled={bed.stage===3} onClick={()=>dispatch({type:"water",index:selected})}/><Action art="clear" visuals={visuals} label="Clear pot" onClick={()=>dispatch({type:"clear",index:selected})}/></>}</div>
 {bed.stage===3?<p className="af-world-result"><Picture art={bed.plant} visuals={visuals}/>Your flower grew!</p>:null}
 <div className="af-world-actions"><Action art="undo" visuals={visuals} label="New garden" onClick={()=>{dispatch({type:"reset"});setSelected(0);}}/></div><PlayTogetherControls/>
 </div>;
}
/** Paint or erase one of nine cells; no score, timing or required pattern. */
function Mosaic({visuals,reduced}){
 const [cells,dispatch]=useReducer(mosaicAction,undefined,initialMosaic),[shape,setShape]=useState("star"),[page,setPage]=useState(0);
 const palette=reduced?mosaicShapes.slice(page*2,page*2+2):mosaicShapes;
 return <div className="af-world-game af-mosaic">
 <div className="af-world-tiles af-mosaic-palette" role="group" aria-label="Picture tools">{palette.map(s=><Action key={s} art={s==="erase"?"clear":s} visuals={visuals} label={names[s]} pressed={shape===s} onClick={()=>setShape(s)}/>)}</div>
 {reduced?<button type="button" onClick={()=>setPage(p=>1-p)}>More shapes</button>:null}
 <p role="status">{names[shape]} selected</p>
 <div className="af-mosaic-board" role="group" aria-label="Picture board">{cells.map((s,i)=><button key={i} type="button" aria-label={"Tile "+(i+1)+": "+(s?names[s]:"Empty")+". Add "+names[shape]} data-shape={s??"empty"} onClick={()=>dispatch({type:"paint",shape,index:i})}>{s?<><Picture art={s} visuals={visuals}/><span className={visuals?"sr-only":""}>{names[s]}</span></>:<span aria-hidden="true">+</span>}</button>)}</div>
 <div className="af-world-actions"><Action art="undo" visuals={visuals} label="New picture" onClick={()=>dispatch({type:"reset"})}/></div>
 </div>;
}
/** An optional, accessible fictional travel planner, reusing the existing worlds. */
function Neighborhood({visuals,reduced,onVisit,state,dispatch,open,setOpen}){
 const heading=useRef(null),focusRequested=useRef(false);
 const place=neighborhoodPlaces.find(p=>p.id===state.place),destination=neighborhoodPlaces.find(p=>p.id===state.destination);
 const mode=neighborhoodTravel.find(m=>m.id===state.mode);
 function act(action){focusRequested.current=true;dispatch(action);}
 useEffect(()=>{if(focusRequested.current){heading.current?.focus();focusRequested.current=false;}},[state]);
 const prompt=state.phase==="choose"?"Where would you like to go?":state.phase==="travel"?"How would you like to get there?":"Ready to visit "+destination.label+"?";
 return <details className="af-scene-options af-neighborhood" open={open} onToggle={event=>setOpen(event.currentTarget.open)}>
 <summary>Explore my neighborhood</summary><div className="af-world-game" data-neighborhood-phase={state.phase}>
 <h4 tabIndex={-1} ref={heading}>{state.phase==="choose"?"Choose a place":destination.label}</h4>
 <p>Starting place: {place.label}</p><p role="status">{prompt}</p>
 {state.phase==="choose"?<Options items={neighborhoodPlaces} reduced={reduced} render={p=><Tile key={p.id} id={p.art} label={p.label} visuals={visuals} onClick={()=>act({type:"choose",id:p.id})}/>}/>:null}
 {state.phase==="travel"?<Options items={neighborhoodTravel} reduced={reduced} render={m=><Tile key={m.id} id={m.art} label={m.label} visuals={visuals} onClick={()=>act({type:"mode",id:m.id})}/>}/>:null}
 {state.phase==="ready"?<><p>{mode.label}</p><div className="af-world-actions"><button type="button" onClick={()=>{dispatch({type:"arrive"});onVisit(destination);}}>Arrive</button><button type="button" onClick={()=>act({type:"back"})}>Change travel choice</button></div></>:null}
 {state.phase!=="choose"?<button type="button" onClick={()=>act({type:"cancel"})}>Cancel trip</button>:null}
 <ReadPlayPrompt prompt={prompt} active={open}/>
 </div></details>;
}

/** Own the selected world and restore focus to the launch control on voluntary exit. */
export default function MemberPlayLab({displaySettings}){
 const [world,setWorld]=useState(null),[more,setMore]=useState(false),[page,setPage]=useState(0),heading=useRef(null),launch=useRef(null),returnId=useRef(null);
 const [neighborhoodStop,setNeighborhoodStop]=useState(null),neighborhoodOrigin=useRef(false);
 const [neighborhood,dispatchNeighborhood]=useReducer(neighborhoodAction,undefined,initialNeighborhood),[neighborhoodOpen,setNeighborhoodOpen]=useState(false);
 const [favorites,setFavorites]=useState([]),[favoritePage,setFavoritePage]=useState(0),[favoritesOpen,setFavoritesOpen]=useState(false),favoriteOrigin=useRef(false);
 const visuals=shouldShowVisuals(displaySettings),reduced=displaySettings?.reducedChoiceMode===true;
 const favoriteWorlds=allWorlds.filter(w=>favorites.includes(w.id));
 const favoriteView=practiceTopicPage(favoriteWorlds,reduced,favoritePage);
 const activeWorld=allWorlds.find(w=>w.id===world);
 /** Only explicit member choices affect this profile-keyed, screen-local list. */
 function toggleFavorite(){if(!activeWorld)return;setFavorites(previous=>previous.includes(world)?previous.filter(id=>id!==world):[...previous,world]);}
 function openFavorite(id){favoriteOrigin.current=true;returnId.current=id;setNeighborhoodStop(null);setWorld(id);}
 useEffect(()=>{if(world)heading.current?.focus();else if(returnId.current){
  const id=returnId.current;
  if(neighborhoodOrigin.current){launch.current?.querySelector(".af-neighborhood summary")?.focus();neighborhoodOrigin.current=false;returnId.current=null;return;}
  const original=Array.from(launch.current?.querySelectorAll(favoriteOrigin.current?"[data-favorite-world]":"[data-world]")??[]).find(button=>(favoriteOrigin.current?button.dataset.favoriteWorld:button.dataset.world)===id);
  (original??(favoriteOrigin.current?launch.current?.querySelector(".af-favorite-worlds > button"):null)??launch.current?.querySelector(".af-more-worlds"))?.focus();returnId.current=null;favoriteOrigin.current=false;
 }},[world]);
 return <section className="af-play-lab" aria-label="Play worlds" data-active-world={world??"none"}>
 {!world?<div ref={launch} className="af-world-launch"><h3>Play worlds</h3><div className="af-world-picker">{worlds.map(w=><button key={w.id} type="button" data-world={w.id} onClick={()=>{returnId.current=w.id;setNeighborhoodStop(null);setWorld(w.id);}}><Picture art={w.art} visuals={visuals}/><span>{w.label}</span></button>)}</div><button type="button" className="af-more-worlds" aria-expanded={more} onClick={()=>setMore(v=>!v)}>{more?"Fewer worlds":"More play worlds"}</button>{more?<><div className="af-extra-world-picker af-world-picker">{extraWorlds.slice(reduced?page*2:0,reduced?page*2+2:extraWorlds.length).map(w=><button key={w.id} type="button" data-world={w.id} onClick={()=>{returnId.current=w.id;setNeighborhoodStop(null);setWorld(w.id);}}><Picture art={w.art} visuals={visuals}/><span>{w.label}</span></button>)}</div>{reduced?<div className="af-world-actions"><p role="status">Worlds {page+1} of {Math.ceil(extraWorlds.length/2)}</p><button type="button" onClick={()=>setPage(p=>(p+Math.ceil(extraWorlds.length/2)-1)%Math.ceil(extraWorlds.length/2))}>Previous worlds</button><button type="button" onClick={()=>setPage(p=>(p+1)%Math.ceil(extraWorlds.length/2))}>Next worlds</button></div>:null}</>:null}
 <section className="af-favorite-worlds" aria-label="Favorite play worlds"><button type="button" className="af-more-worlds" aria-expanded={favoritesOpen} onClick={()=>setFavoritesOpen(v=>!v)}>My favorite worlds ({favoriteWorlds.length})</button>
 {favoritesOpen?<><p>Favorites stay here until you leave Play.</p>
 {favoriteWorlds.length?<><div className="af-world-tiles" role="group" aria-label="Favorite worlds">{favoriteView.items.map(w=><button key={w.id} type="button" data-favorite-world={w.id} onClick={()=>openFavorite(w.id)}><Picture art={w.art} visuals={visuals}/><span>{w.label}</span></button>)}</div>
 {favoriteView.pageCount>1?<div className="af-world-actions"><p role="status">Favorites {favoriteView.page+1} of {favoriteView.pageCount}</p><button type="button" onClick={()=>setFavoritePage((favoriteView.page+favoriteView.pageCount-1)%favoriteView.pageCount)}>Previous favorites</button><button type="button" onClick={()=>setFavoritePage((favoriteView.page+1)%favoriteView.pageCount)}>Next favorites</button></div>:null}</>:<p>Choose a world and add it to your favorites.</p>}
 </>:null}</section><Neighborhood visuals={visuals} reduced={reduced} state={neighborhood} dispatch={dispatchNeighborhood} open={neighborhoodOpen} setOpen={setNeighborhoodOpen} onVisit={destination=>{neighborhoodOrigin.current=true;returnId.current=destination.world;setNeighborhoodStop(destination.stop??null);setWorld(destination.world);}}/></div>:<>
 <div className="af-world-header"><h3 tabIndex={-1} ref={heading}>{activeWorld?.label}</h3><button type="button" className="af-world-back" onClick={()=>setWorld(null)}>Back</button></div>
 <p className="af-world-caption">Just for fun · Nothing saved</p>
 <button type="button" className="af-world-favorite-toggle" aria-pressed={favorites.includes(world)} onClick={toggleFavorite}>{favorites.includes(world)?"Remove from favorites":"Add to favorites"}</button>
 {world==="shop"?<Shop visuals={visuals} reduced={reduced}/>:world==="garden"?<Garden visuals={visuals}/>:world==="mosaic"?<Mosaic visuals={visuals} reduced={reduced}/>:<ExtraPlayWorld key={world} world={world} visuals={visuals} reduced={reduced} initialStop={neighborhoodStop}/>}
 </>}
 </section>;
}
