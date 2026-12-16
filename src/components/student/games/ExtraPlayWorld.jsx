/** Route registry for additional worlds. Stable IDs preserve existing navigation. */
import {Pizza,Room,Puzzle,Coloring} from "./CreativePlayWorlds.jsx";
import {Pet,Bus,Cafe,Town} from "./EverydayPlayWorlds.jsx";
import {Music} from "./MusicPlayWorld.jsx";
import LaundryWorld from "./LaundryWorld.jsx";

export const extraWorlds=[{id:"music",label:"Music maker",art:"music"},{id:"pizza",label:"Pizza kitchen",art:"pizza"},{id:"pet",label:"My pet",art:"cat"},{id:"bus",label:"Bus adventure",art:"bus"},{id:"room",label:"My room",art:"sofa"},{id:"puzzle",label:"Picture pairs",art:"memory"},{id:"color",label:"Coloring studio",art:"mosaic"},{id:"cafe",label:"My café",art:"cup"},{id:"town",label:"My town",art:"home"},{id:"laundry",label:"Laundry room",art:"laundry"}];

// Each route has one component. A new world is mounted when the member changes route.
const games=Object.freeze({music:Music,pizza:Pizza,pet:Pet,bus:Bus,room:Room,puzzle:Puzzle,color:Coloring,cafe:Cafe,town:Town,laundry:LaundryWorld});

/** Render only a known world. No fallback route or automatic launch. */
export function ExtraPlayWorld({world,...props}){
 const Game=Object.hasOwn(games,world)?games[world]:null;
 return Game?<Game {...props}/>:null;
}
