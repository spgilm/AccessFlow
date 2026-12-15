/** Read-only communication and activity presentation helpers. */
export function memberBoardChoices(items,category,favoritesOnly=false){
 const rows=Array.isArray(items)?items:[];
 return rows.filter(item=>favoritesOnly?item.isFavorite===true:category==="all"||(item.category||"custom")===category).sort((a,b)=>Number(Boolean(b.isFavorite))-Number(Boolean(a.isFavorite)));
}
const games=Object.freeze({rps:["✋","Choose one of three moves."],wheel:["🎡","Spin for an idea or choose for yourself."],word:["🔤","Find a word one letter at a time."],ttt:["⭕","Take turns with another player."],snake:["🐍","Move toward the snack when ready."],dino:["🦖","Jump over obstacles."],memory:["🃏","Find matching pictures."],float:["🐦","Guide the bird through spaces."]});
export function memberGameDetails(id){const row=Object.hasOwn(games,id)?games[id]:["","Choose an activity you enjoy."];return {symbol:row[0],description:row[1]};}

/** Suggestions use only the configured vocabulary, in configured order.
 * No history, remote model, or silent insertion of a message. */
export function memberWordSuggestions(items,typed,limit=4){
 const query=String(typed??"").trim().toLowerCase();
 if(!query||!Array.isArray(items))return [];
 const seen=new Set();
 return items.filter(item=>{
  const label=String(item?.label??"").trim(),phrase=String(item?.phraseText??label).trim();
  if(!label||seen.has(label.toLowerCase()))return false;
  const matches=label.toLowerCase().startsWith(query)||phrase.toLowerCase().startsWith(query);
  if(matches)seen.add(label.toLowerCase());
  return matches;
 }).slice(0,Math.max(0,Math.min(8,Number.isInteger(limit)?limit:4)));
}
/** Stable scan positions over the visible page only; moving is not selection. */
export function memberScanIndex(index,length,delta=1){
 if(!Number.isInteger(length)||length<1)return 0;
 const start=Number.isInteger(index)?index:0;
 return ((start+(Number.isInteger(delta)?delta:0))%length+length)%length;
}
