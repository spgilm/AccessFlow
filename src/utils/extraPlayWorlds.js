// Local pretend-play state; no real purchases, records, timers or penalties.
export const toppings=Object.freeze(["cheese","tomato","mushroom","pepper"]);
export const initialPizza=()=>({toppings:[],baked:false});
export function pizzaAction(s,a){
 if(a.type==="reset")return initialPizza();
 if(s.baked)return s;
 if(a.type==="bake")return {...s,baked:true};
 if(a.type==="toggle"&&toppings.includes(a.id))return {...s,toppings:s.toppings.includes(a.id)?s.toppings.filter(t=>t!==a.id):[...s.toppings,a.id]};
 return s;
}
export const petActions=Object.freeze(["feed","play","rest","pet"]);
export function petAction(s,a){return petActions.includes(a)?{last:a,count:s.count+1}:s;}
export const stops=Object.freeze([{id:"home",label:"Home",art:"home"},{id:"library",label:"Library",art:"book"},{id:"park",label:"Park",art:"sunflower"},{id:"shop",label:"Shop",art:"shopping"},{id:"cafe",label:"Café",art:"cup"}].map(Object.freeze));
export function busAction(s,a){if(a==="reset")return 0;if(a==="next")return (s+1)%stops.length;if(a==="back")return (s+stops.length-1)%stops.length;return s;}
export const furnishings=Object.freeze(["sofa","lamp","plant","book"]);
export const initialRoom=()=>Array(4).fill(null);
export function roomAction(s,a){if(a.type==="reset")return initialRoom();if(!Number.isInteger(a.index)||a.index<0||a.index>=s.length||!(a.item===null||furnishings.includes(a.item)))return s;return s.map((v,i)=>i===a.index?a.item:v);}
export const puzzlePairs=Object.freeze(["star","heart","circle","book"]);
export const puzzleDeck=Object.freeze(["heart","book","star","circle","star","heart","circle","book"]);
export const initialPuzzle=()=>({open:[],matched:[]});
export function puzzleAction(s,a){
 if(a.type==="reset")return initialPuzzle();
 if(a.type==="close"&&s.open.length===2)return {...s,open:[]};
 if(a.type!=="flip"||!Number.isInteger(a.index)||a.index<0||a.index>=puzzleDeck.length||s.matched.includes(a.index)||s.open.includes(a.index)||s.open.length===2)return s;
 const open=[...s.open,a.index];
 return open.length===2&&puzzleDeck[open[0]]===puzzleDeck[open[1]]?{open:[],matched:[...s.matched,...open]}:{...s,open};
}
export const colors=Object.freeze(["blue","pink","green","yellow"]);
export const initialColor=()=>Array(6).fill(null);
export function colorAction(s,a){if(a.type==="reset")return initialColor();if(!Number.isInteger(a.index)||a.index<0||a.index>=s.length||!(a.color===null||colors.includes(a.color)))return s;return s.map((c,i)=>i===a.index?a.color:c);}
export const cafeItems=Object.freeze(["cup","bread","food"]);
export const initialCafe=()=>({order:[],served:false});
export function cafeAction(s,a){if(a.type==="reset")return initialCafe();if(s.served)return s;if(a.type==="serve"&&s.order.length)return {...s,served:true};if(a.type==="add"&&cafeItems.includes(a.id)&&s.order.length<4)return {...s,order:[...s.order,a.id]};if(a.type==="undo"&&s.order.length)return {...s,order:s.order.slice(0,-1)};return s;}
export const notes=Object.freeze([{id:"C",hz:261.63},{id:"D",hz:293.66},{id:"E",hz:329.63},{id:"G",hz:392}].map(Object.freeze));
export function addNote(s,id){return notes.some(n=>n.id===id)?[...s,id].slice(-8):s;}
