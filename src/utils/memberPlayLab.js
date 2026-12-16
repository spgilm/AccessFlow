// Fictional play only. All state is component-local; no clinical, assessment or persistence hooks.
/** Fixed fictional budget in whole dollars. */
export const SHOP_BUDGET=10;
/** Immutable item catalog with stable IDs and positive fictional prices. */
export const shopItems=Object.freeze([{id:"apple",label:"Apple",art:"food",price:2},{id:"water",label:"Water",art:"water",price:1},{id:"bread",label:"Bread",art:"bread",price:3},{id:"milk",label:"Milk",art:"milk",price:4}].map(Object.freeze));
/** Supported plants; all grow at the same voluntary pace. */
export const plants=Object.freeze(["sunflower","tulip"]);
/** Allowed shape IDs including an explicit erase tool. */
export const mosaicShapes=Object.freeze(["star","heart","circle","erase"]);
/** Return a fresh basket for each launch or restart. */
export const initialShop=()=>({basket:[],paid:false});
/** Compute totals from catalog prices, never UI labels. */
export function shopTotal(state){return state.basket.reduce((sum,id)=>sum+(shopItems.find(i=>i.id===id)?.price??0),0);}
/** Reject additions over budget and changes after checkout; remove only one instance. */
export function shopAction(state,action){
 if(action.type==="reset")return initialShop();
 if(state.paid)return state;
 if(action.type==="pay")return state.basket.length?{...state,paid:true}:state;
 const item=shopItems.find(i=>i.id===action.id);
 if(!item)return state;
 if(action.type==="add"&&shopTotal(state)+item.price<=SHOP_BUDGET)return {...state,basket:[...state.basket,item.id]};
 if(action.type==="remove"){const index=state.basket.lastIndexOf(item.id);if(index>=0)return {...state,basket:state.basket.filter((_,i)=>i!==index)};}
 return state;
}
/** Allocate independent pot objects rather than shared references. */
export const initialGarden=()=>Array.from({length:3},()=>({plant:null,stage:0}));
/** Apply one bounded action to one pot; no elapsed-time growth. */
export function gardenAction(beds,action){
 if(action.type==="reset")return initialGarden();
 if(!Number.isInteger(action.index)||action.index<0||action.index>=beds.length)return beds;
 const bed=beds[action.index];let next;
 if(action.type==="plant"&&plants.includes(action.plant)&&!bed.plant)next={plant:action.plant,stage:1};
 if(action.type==="water"&&bed.plant&&bed.stage<3)next={...bed,stage:bed.stage+1};
 if(action.type==="clear"&&bed.plant)next={plant:null,stage:0};
 return next?beds.map((b,i)=>i===action.index?next:b):beds;
}
/** Allocate a fresh nine-cell board. */
export const initialMosaic=()=>Array(9).fill(null);
/** Paint or erase only a valid cell, returning the prior reference for no-op actions. */
export function mosaicAction(cells,action){
 if(action.type==="reset")return initialMosaic();
 if(action.type!=="paint"||!Number.isInteger(action.index)||action.index<0||action.index>=cells.length||!mosaicShapes.includes(action.shape))return cells;
 const shape=action.shape==="erase"?null:action.shape;
 return cells[action.index]===shape?cells:cells.map((c,i)=>i===action.index?shape:c);
}

/** Bounded local picture history; snapshots contain nine cells, never participant data. */
export const MOSAIC_UNDO_LIMIT=20;
export function initialMosaicHistory(){return {cells:initialMosaic(),past:[]};}
/** Preserve the old paint/erase contract and ignore no-op edits. Undo also reverses a reset. */
export function mosaicHistoryAction(state,action){
 if(action.type==="undo"){
  if(!state.past.length)return state;
  return {cells:state.past[state.past.length-1],past:state.past.slice(0,-1)};
 }
 const cells=mosaicAction(state.cells,action);
 if(cells===state.cells||cells.every((value,index)=>value===state.cells[index]))return state;
 return {cells,past:[...state.past,state.cells].slice(-MOSAIC_UNDO_LIMIT)};
}
