// Local pretend-play state; no real purchases, records, timers or penalties.
/** Stable topping choices used by both the reducer and the scene. */
export const toppings=Object.freeze(["cheese","tomato","mushroom","pepper"]);
/** Create a fresh unbaked pizza. */
export const initialPizza=()=>({toppings:[],baked:false});
/** Toggle known toppings or bake; resetting explicitly starts another pizza. */
export function pizzaAction(s,a){
 if(a.type==="reset")return initialPizza();
 if(s.baked)return s;
 if(a.type==="bake")return {...s,baked:true};
 if(a.type==="toggle"&&toppings.includes(a.id))return {...s,toppings:s.toppings.includes(a.id)?s.toppings.filter(t=>t!==a.id):[...s.toppings,a.id]};
 return s;
}
/** Only these voluntary actions affect the virtual pet. */
export const petActions=Object.freeze(["feed","play","rest","pet"]);
/** Record a local reaction, not a simulated health score or saved assessment. */
export function petAction(s,a){return petActions.includes(a)?{last:a,count:s.count+1}:s;}
/** Immutable fictional destinations shared by Bus and Town. */
export const stops=Object.freeze([{id:"home",label:"Home",art:"home"},{id:"library",label:"Library",art:"book"},{id:"park",label:"Park",art:"sunflower"},{id:"shop",label:"Shop",art:"shopping"},{id:"cafe",label:"Café",art:"cup"}].map(Object.freeze));
/** Wrap in either direction so the route has no dead ends. */
export function busAction(s,a){if(a==="reset")return 0;if(a==="next")return (s+1)%stops.length;if(a==="back")return (s+stops.length-1)%stops.length;return s;}
/** Valid room placement choices. */
export const furnishings=Object.freeze(["sofa","lamp","plant","book"]);
/** Four independent empty placement spaces. */
export const initialRoom=()=>Array(4).fill(null);
/** Replace or erase a bounded room position. */
export function roomAction(s,a){if(a.type==="reset")return initialRoom();if(!Number.isInteger(a.index)||a.index<0||a.index>=s.length||!(a.item===null||furnishings.includes(a.item)))return s;return s.map((v,i)=>i===a.index?a.item:v);}
/** Available picture-pair symbols. */
export const puzzlePairs=Object.freeze(["star","heart","circle","book"]);
/** Deterministic deck with two of each symbol. */
export const puzzleDeck=Object.freeze(["heart","book","star","circle","star","heart","circle","book"]);
/** Start with all cards hidden and no matches. */
export const initialPuzzle=()=>({open:[],matched:[]});
/** Keep a mismatch open until explicit retry; matched cards cannot be reopened. */
export function puzzleAction(s,a){
 if(a.type==="reset")return initialPuzzle();
 if(a.type==="close"&&s.open.length===2)return {...s,open:[]};
 if(a.type!=="flip"||!Number.isInteger(a.index)||a.index<0||a.index>=puzzleDeck.length||s.matched.includes(a.index)||s.open.includes(a.index)||s.open.length===2)return s;
 const open=[...s.open,a.index];
 return open.length===2&&puzzleDeck[open[0]]===puzzleDeck[open[1]]?{open:[],matched:[...s.matched,...open]}:{...s,open};
}
/** Valid palette IDs shared with the illustrated scene. */
export const colors=Object.freeze(["blue","pink","green","yellow"]);
/** Six uncolored picture regions. */
export const initialColor=()=>Array(6).fill(null);
/** Apply a valid color or erase only one region. */
export function colorAction(s,a){if(a.type==="reset")return initialColor();if(!Number.isInteger(a.index)||a.index<0||a.index>=s.length||!(a.color===null||colors.includes(a.color)))return s;return s.map((c,i)=>i===a.index?a.color:c);}
/** Fictional menu choices. */
export const cafeItems=Object.freeze(["cup","bread","food"]);
/** Create a fresh empty tray. */
export const initialCafe=()=>({order:[],served:false});
/** Limit the tray to four items; serve a nonempty order once. */
export function cafeAction(s,a){if(a.type==="reset")return initialCafe();if(s.served)return s;if(a.type==="serve"&&s.order.length)return {...s,served:true};if(a.type==="add"&&cafeItems.includes(a.id)&&s.order.length<4)return {...s,order:[...s.order,a.id]};if(a.type==="undo"&&s.order.length)return {...s,order:s.order.slice(0,-1)};return s;}
/** Original single-tone frequencies, not recorded or copyrighted music. */
export const notes=Object.freeze([{id:"C",hz:261.63},{id:"D",hz:293.66},{id:"E",hz:329.63},{id:"G",hz:392}].map(Object.freeze));
/** Keep only the latest eight valid note IDs. */
export function addNote(s,id){return notes.some(n=>n.id===id)?[...s,id].slice(-8):s;}
