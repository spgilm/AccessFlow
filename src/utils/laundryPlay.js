/** Fictional laundry room. All actions are explicit, local and reversible.
 * No machinery instructions, real-world completion, time limits, scoring or saved records.
 */
export const laundryItems=Object.freeze([
 {id:"shirt",label:"Shirt",symbol:"👕"},{id:"towel",label:"Towel",symbol:"🟨"},{id:"socks",label:"Socks",symbol:"🧦"}
].map(Object.freeze));
export const laundryStages=Object.freeze(["Dirty clothes","In basket","Pretend washed","Put away"]);
/** Fresh independent item positions and bounded undo history. */
export function initialLaundry(){return {positions:[0,0,0],past:[]};}
/** Move one known item one step forward/back, undo, or reset. Never infer readiness. */
export function laundryAction(state,action){
 if(action.type==="undo"){
  if(!state.past.length)return state;
  return {positions:state.past.at(-1),past:state.past.slice(0,-1)};
 }
 let positions;
 if(action.type==="reset")positions=initialLaundry().positions;
 else{
  const index=laundryItems.findIndex(item=>item.id===action.id);
  if(index<0||!["next","back"].includes(action.type))return state;
  const next=Math.max(0,Math.min(laundryStages.length-1,state.positions[index]+(action.type==="next"?1:-1)));
  if(next===state.positions[index])return state;
  positions=state.positions.map((value,i)=>i===index?next:value);
 }
 if(positions.every((value,index)=>value===state.positions[index]))return state;
 return {positions,past:[...state.past,state.positions].slice(-20)};
}
