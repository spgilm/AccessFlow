// Pure presentation mappings. No persistence or care records.
/** Stable accessible labels and colors for optional cat customization. */
export const petCoats=Object.freeze([{id:"ginger",label:"Ginger",fill:"#EAC091"},{id:"gray",label:"Gray",fill:"#B5B9C9"},{id:"cream",label:"Cream",fill:"#FFF0D4"}].map(Object.freeze));
/** Wall colors; not a change to saved profile display settings. */
export const roomThemes=Object.freeze([{id:"blue",label:"Blue",fill:"#D9EEFF"},{id:"green",label:"Green",fill:"#D9F1DD"},{id:"peach",label:"Peach",fill:"#FCE6D4"}].map(Object.freeze));
/** Resolve a known theme or use the first defined theme. */
export function choiceColor(options,id){return (options.find(x=>x.id===id)??options[0]).fill;}
/** Region labels in the same order as the SVG paths and native buttons. */
export const paintParts=Object.freeze(["Cloud","Sun","Kite","House","Flower","Tree"]);
/** Palette values shared with the coloring picture. */
export const scenePaint=Object.freeze({blue:"#AED5FA",pink:"#F5BDD5",green:"#B8E6C7",yellow:"#F9E09B"});
/** Resolve a valid color; erase and unknown values use white. */
export const getPaint=id=>Object.hasOwn(scenePaint,id)?scenePaint[id]:"#FFFFFF";
/** Deterministic positions inside the pizza illustration. */
export const toppingPositions=Object.freeze({tomato:[[105,66],[190,73],[150,132],[92,154],[210,156]],cheese:[[136,65],[170,86],[105,112],[184,145],[140,177]],mushroom:[[82,93],[155,48],[218,116],[121,145],[183,181]],pepper:[[124,87],[180,112],[83,132],[153,160],[205,92]]});
/** Derive unique rendered pieces from selected topping IDs; ignore duplicates and unknowns. */
export function pizzaPieces(selected){return Object.keys(toppingPositions).filter(id=>selected.includes(id)).flatMap(id=>toppingPositions[id].map(([x,y],index)=>({id,x,y,key:id+index})));}
/** Distinct colors for fictional building illustrations. */
export const destinationColors=Object.freeze({home:"#F7D6A9",library:"#D6C8F2",park:"#C7E9C6",shop:"#F3C6D1",cafe:"#F5D8A4"});
/** Resolve a known destination color or the home default. */
export function destinationColor(id){return Object.hasOwn(destinationColors,id)?destinationColors[id]:destinationColors.home;}
