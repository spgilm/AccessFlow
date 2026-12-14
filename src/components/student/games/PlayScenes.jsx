/** Decorative illustrated play scenes derived from supplied game state. Native interactive controls live in the owning world. */
import {pizzaPieces,choiceColor,petCoats,roomThemes,getPaint,destinationColor} from "../../../utils/playScene.js";
import MemberIllustration from "../MemberIllustration.jsx";
/** Decorative SVG derived entirely from the selected toppings and baked flag. */
export function PizzaScene({toppings,baked}){
 return <svg className="af-play-scene" viewBox="0 0 300 240" aria-hidden="true" focusable="false">
 <rect width="300" height="240" rx="20" fill={baked?"#DDECCB":"#F0E1D4"}/><path d="M0 36h300M0 75h300M0 114h300M0 153h300M0 192h300" stroke="#CBAF97" opacity=".28" strokeWidth="2"/>
 <ellipse cx="150" cy="130" rx="115" ry="101" fill="#D6BDA6"/><circle cx="150" cy="120" r="99" fill={baked?"#BC7842":"#DBA76E"} stroke="#965E38" strokeWidth="3"/><circle cx="150" cy="120" r="87" fill="#D36C57"/><circle cx="150" cy="120" r="81" fill={baked?"#F3C766":"#F7DC94"}/>
 {pizzaPieces(toppings).map(({id,x,y,key})=><g key={key} data-topping={id} transform={"translate("+x+" "+y+")"}>{id==="tomato"?<><circle r="12" fill="#E76D62" stroke="#AB4B44" strokeWidth="2"/><path d="M-7 0H7M0-7V7" stroke="#FFD19B" strokeWidth="2"/></>:id==="cheese"?<path d="m-11-6 19-4 5 14-20 5z" fill="#FFF2BD" stroke="#D7B964" strokeWidth="2"/>:id==="mushroom"?<><path d="M-4 0H4L6 11H-6Z" fill="#F9EDDA"/><path d="M-13 1Q-12-14 0-14T13 1Z" fill="#AD8169" stroke="#7D5948" strokeWidth="1.5"/></>:<path d="M-9-8Q11-13 9 4Q7 14-7 6" fill="none" stroke="#39865B" strokeWidth="5" strokeLinecap="round"/>}</g>)}
 {baked?<g fill="#FFF6D8"><path d="M27 30l4-9 4 9 9 4-9 4-4 9-4-9-9-4z"/><path d="M265 28l4-9 4 9 9 4-9 4-4 9-4-9-9-4z"/></g>:null}
 </svg>;
}
/** Render coat color and the latest voluntary action; no animations or timers required. */
export function PetScene({coat,action}){
 const fill=choiceColor(petCoats,coat),rest=action==="rest";
 return <svg className="af-play-scene" viewBox="0 0 320 205" aria-hidden="true" focusable="false" data-pet-action={action??"idle"} data-coat={coat}>
 <rect width="320" height="205" rx="20" fill="#E7F2FC"/><rect y="133" width="320" height="72" fill="#E1CFB9"/><rect x="18" y="16" width="68" height="65" rx="6" fill="#B1DBF5" stroke="#fff" strokeWidth="5"/><path d="M52 18v60M20 48h64" stroke="#fff" strokeWidth="4"/><ellipse cx="161" cy="173" rx="96" ry="20" fill="#C4ABD9"/>
 <g stroke="#614D46" strokeWidth="3" strokeLinejoin="round" transform={rest?"translate(0 24)":action==="play"?"translate(0 -9)":undefined}>
 <path d="M202 145q55 5 50-35" fill="none" stroke={fill} strokeWidth="17" strokeLinecap="round"/><ellipse cx="167" cy="132" rx="54" ry="39" fill={fill}/><ellipse cx="144" cy="159" rx="22" ry="10" fill={fill}/><ellipse cx="193" cy="159" rx="22" ry="10" fill={fill}/><path d="M111 86 112 37 147 60h25l34-23 4 49q18 45-49 50-65-4-50-50z" fill={fill}/><path d="m120 52 17 13-16 9zm77 0-17 13 17 9z" fill="#F0B5B5" stroke="none"/>
 {rest?<path d="M135 89q8 8 16 0m20 0q8 8 16 0" fill="none" strokeLinecap="round"/>:<><ellipse cx="143" cy="88" rx="5" ry="7" fill="#403B45" stroke="none"/><ellipse cx="179" cy="88" rx="5" ry="7" fill="#403B45" stroke="none"/></>}
 <path d="m157 100 5 4 5-4m-5 4v6m-15 0q7 6 15 0 8 6 15 0M122 104l18 2m-18 8 18-3m44-5 18-2m-18 7 18 3" fill="none" strokeWidth="2.3"/>
 </g>
 {action==="feed"?<g transform="translate(28 147)"><path d="M0 0h65l-9 27H9Z" fill="#8CC6E8" stroke="#42627B" strokeWidth="2"/><ellipse cx="32" cy="0" rx="32" ry="7" fill="#A7774F"/><circle cx="18" cy="-1" r="3" fill="#D3A271"/><circle cx="41" cy="-2" r="3" fill="#D3A271"/></g>:action==="play"?<g><circle cx="267" cy="159" r="21" fill="#F1A9B5" stroke="#8E5666" strokeWidth="2"/><path d="M248 153q20 10 34-6m-32 18q17 9 32-5" stroke="#fff" fill="none" strokeWidth="3"/></g>:action==="pet"?<path d="M263 76l-19-19q-12-16 1-22 11-5 18 7 7-12 18-7 13 6 1 22z" fill="#ECA0B7"/>:rest?<g fill="#6C6591" fontSize="17" fontWeight="bold"><text x="228" y="51">Z</text><text x="246" y="35">Z</text></g>:null}
 </svg>;
}
/** Render a fictional destination and optionally a bus; native controls stay outside the scene. */
export function TravelScene({stop,activity,bus=false}){
 return <div className="af-travel-scene" data-destination={stop.id} data-activity={activity||undefined}><svg className="af-play-scene" viewBox="0 0 320 190" aria-hidden="true" focusable="false">
 <rect width="320" height="190" rx="20" fill="#CDE7FA"/><circle cx="274" cy="34" r="20" fill="#FBE4A0"/><path d="M0 105Q74 55 149 109T320 91V190H0Z" fill="#AED6A6"/><rect y="135" width="320" height="55" fill="#C3C6D1"/><path d="M0 165H320" stroke="#fff" strokeWidth="3" strokeDasharray="17 13"/>
 {stop.id==="park"?<><path d="M82 109V64M244 114V60" stroke="#956F4C" strokeWidth="9"/><circle cx="82" cy="58" r="32" fill="#75B88B"/><circle cx="244" cy="56" r="34" fill="#83C098"/><path d="M120 113h80m-70 0v20m60-20v20" stroke="#956F4C" strokeWidth="7"/></>:<g stroke="#65718B" strokeWidth="2.5"><rect x="92" y="61" width="136" height="74" rx="4" fill={destinationColor(stop.id)}/><path d="m80 62 80-44 80 44z" fill="#859BC4"/><rect x="145" y="91" width="30" height="44" rx="3" fill="#9BAFC8"/><rect x="105" y="78" width="28" height="25" rx="3" fill="#E9F8FF"/><rect x="187" y="78" width="28" height="25" rx="3" fill="#E9F8FF"/></g>}
 {bus?<g transform="translate(25 126)" stroke="#566379" strokeWidth="2.5"><rect width="101" height="42" rx="9" fill="#F6D47D"/><rect x="8" y="6" width="76" height="20" rx="4" fill="#CDE7FA"/><path d="M34 6v20m26-20v20"/><circle cx="23" cy="42" r="8" fill="#566379"/><circle cx="79" cy="42" r="8" fill="#566379"/></g>:<g transform="translate(260 119)" stroke="#63728A" strokeWidth="2.5"><circle cx="0" cy="0" r="12" fill="#E1B088"/><path d="M-13 36v-16q13-14 26 0v16" fill="#9CA9DB"/><path d="M-7 36v12m14-12v12" strokeWidth="5"/></g>}
 </svg><span className="af-travel-sign"><MemberIllustration name={stop.art}/><strong>{stop.label}</strong></span>{activity?<span className="af-travel-action">{activity}</span>:null}</div>;
}
/** Map six reducer values to recognizable regions in the same order as the native controls. */
export function ColorScene({cells}){
 return <svg className="af-play-scene af-color-preview" viewBox="0 0 320 200" aria-hidden="true" focusable="false"><rect width="320" height="200" rx="20" fill="#E7F0F8"/><path d="M0 156Q80 120 160 155T320 146V200H0Z" fill="#DFEBDD"/>
 <g stroke="#65718B" strokeWidth="2.5" strokeLinejoin="round"><path data-part="0" d="M28 53Q15 35 36 31Q42 9 62 22Q84 9 95 33Q119 34 113 53Z" fill={getPaint(cells[0])}/><circle data-part="1" cx="259" cy="38" r="23" fill={getPaint(cells[1])}/><path data-part="2" d="m171 15 26 28-26 35-26-35z" fill={getPaint(cells[2])}/><path d="M171 78q28 22 0 40" fill="none"/><path data-part="3" d="M32 121 82 82l50 39v58H32z" fill={getPaint(cells[3])}/><rect x="71" y="144" width="21" height="35" fill="#D6C4AD"/><path d="M170 178v-35m0 22q-17-13-21-5m21-1q16-13 21-6" stroke="#79A784" fill="none" strokeWidth="4"/><path data-part="4" d="M170 140q-23-6-12-21 12-10 12 4 1-14 13-4 11 15-13 21z" fill={getPaint(cells[4])}/><path d="M262 145v37" stroke="#9D795C" strokeWidth="11"/><path data-part="5" d="M234 147q-17-20 4-29-5-25 21-24 20-13 31 11 23 12 8 35-7 15-64 7z" fill={getPaint(cells[5])}/></g></svg>;
}
/** Decorative backdrop behind accessible placement buttons. */
export function RoomBackdrop({theme}){return <svg className="af-room-backdrop" viewBox="0 0 320 240" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="320" height="240" fill={choiceColor(roomThemes,theme)}/><path d="M0 130h320v110H0Z" fill="#DDC7AD"/><path d="M0 130h320M35 240l80-110m170 110-80-110" stroke="#B69E86" strokeWidth="2"/><rect x="122" y="14" width="76" height="64" rx="4" fill="#B7DAF2" stroke="#fff" strokeWidth="6"/><path d="M160 15v63M123 46h74" stroke="#fff" strokeWidth="4"/><ellipse cx="160" cy="188" rx="105" ry="31" fill="#C7B7E6"/></svg>;}
