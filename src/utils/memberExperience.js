/** Read-only communication and activity presentation helpers. */
export function memberBoardChoices(items,category,favoritesOnly=false){
 const rows=Array.isArray(items)?items:[];
 return rows.filter(item=>favoritesOnly?item.isFavorite===true:category==="all"||(item.category||"custom")===category).sort((a,b)=>Number(Boolean(b.isFavorite))-Number(Boolean(a.isFavorite)));
}
const games=Object.freeze({rps:["✋","Choose one of three moves."],wheel:["🎡","Spin for an idea or choose for yourself."],word:["🔤","Find a word one letter at a time."],ttt:["⭕","Take turns with another player."],snake:["🐍","Move toward the snack when ready."],dino:["🦖","Jump over obstacles."],memory:["🃏","Find matching pictures."],float:["🐦","Guide the bird through spaces."]});
export function memberGameDetails(id){const row=Object.hasOwn(games,id)?games[id]:["","Choose an activity you enjoy."];return {symbol:row[0],description:row[1]};}
