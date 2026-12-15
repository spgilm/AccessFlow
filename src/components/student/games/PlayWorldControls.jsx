/** Shared picture-first controls for optional play. No storage or clinical callbacks. */
import {useState} from "react";
import {practiceTopicPage} from "../../../utils/memberPractice.js";
import MemberIllustration from "../MemberIllustration.jsx";

const labels={cheese:"Cheese",tomato:"Tomato",mushroom:"Mushroom",pepper:"Pepper",sofa:"Sofa",lamp:"Lamp",plant:"Plant",book:"Books",cup:"Drink",bread:"Toast",food:"Fruit",star:"Star",heart:"Heart",circle:"Circle",blue:"Blue",pink:"Pink",green:"Green",yellow:"Yellow"};
/** Resolve a short visible label; unknown IDs remain readable. */
export const title=id=>labels[id]??id;
/** Reuse the flower illustration for the room plant. */
const art=id=>id==="plant"?"sunflower":id;
/** Optional decorative art; meaningful labels remain on native controls. */
export function Pic({id,visuals}){
 return visuals?<MemberIllustration name={art(id)}/>:null;}
/** Native choice button: never substitute a clickable SVG or div. */
export function Tile({id,label,visuals,onClick,pressed,disabled,ariaLabel}){
 return <button type="button" onClick={onClick} aria-label={ariaLabel??label} aria-pressed={pressed} disabled={disabled}><Pic id={id} visuals={visuals}/><span>{label}</span></button>;}
/** Page only when reduced-choice mode is enabled; all options remain available. */
export function Options({items,reduced,render}){
 const [page,setPage]=useState(0);
 const view=practiceTopicPage(items,reduced,page);
 return <><div className="af-world-tiles">{view.items.map(render)}</div>{view.pageCount>1?<div className="af-choice-pagination"><p role="status">Choices {view.page+1} of {view.pageCount}</p><div className="af-world-actions"><button type="button" onClick={()=>setPage((view.page+view.pageCount-1)%view.pageCount)}>Previous choices</button><button type="button" onClick={()=>setPage((view.page+1)%view.pageCount)}>More choices</button></div></div>:null}</>;}
