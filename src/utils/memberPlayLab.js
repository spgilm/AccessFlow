// Fictional play only. All state is component-local; no clinical, assessment or persistence hooks.
export const SHOP_BUDGET=10;
export const shopItems=Object.freeze([{id:"apple",label:"Apple",art:"food",price:2},{id:"water",label:"Water",art:"water",price:1},{id:"bread",label:"Bread",art:"bread",price:3},{id:"milk",label:"Milk",art:"milk",price:4}].map(Object.freeze));
export const plants=Object.freeze(["sunflower","tulip"]);
export const mosaicShapes=Object.freeze(["star","heart","circle","erase"]);
export const initialShop=()=>({basket:[],paid:false});
export function shopTotal(state){return state.basket.reduce((sum,id)=>sum+(shopItems.find(i=>i.id===id)?.price??0),0);}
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
export const initialGarden=()=>Array.from({length:3},()=>({plant:null,stage:0}));
export function gardenAction(beds,action){
 if(action.type==="reset")return initialGarden();
 if(!Number.isInteger(action.index)||action.index<0||action.index>=beds.length)return beds;
 const bed=beds[action.index];let next;
 if(action.type==="plant"&&plants.includes(action.plant)&&!bed.plant)next={plant:action.plant,stage:1};
 if(action.type==="water"&&bed.plant&&bed.stage<3)next={...bed,stage:bed.stage+1};
 if(action.type==="clear"&&bed.plant)next={plant:null,stage:0};
 return next?beds.map((b,i)=>i===action.index?next:b):beds;
}
export const initialMosaic=()=>Array(9).fill(null);
export function mosaicAction(cells,action){
 if(action.type==="reset")return initialMosaic();
 if(action.type!=="paint"||!Number.isInteger(action.index)||action.index<0||action.index>=cells.length||!mosaicShapes.includes(action.shape))return cells;
 const shape=action.shape==="erase"?null:action.shape;
 return cells[action.index]===shape?cells:cells.map((c,i)=>i===action.index?shape:c);
}
