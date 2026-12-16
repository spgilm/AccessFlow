/** Read-only communication and activity presentation helpers. */
export function memberBoardChoices(items,category,favoritesOnly=false,preservePositions=false){
 const rows=Array.isArray(items)?items:[];
 const filtered=rows.filter(item=>favoritesOnly?item.isFavorite===true:category==="all"||(item.category||"custom")===category);
 return preservePositions?filtered:filtered.sort((a,b)=>Number(Boolean(b.isFavorite))-Number(Boolean(a.isFavorite)));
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

/** Pagination leaves the configured ordering unchanged; reduced choice overrides size. */
export function memberAacPage(items,reduced,requestedSize,requestedPage=0){
 const rows=Array.isArray(items)?items:[];
 const size=reduced?2:[4,8,12].includes(requestedSize)?requestedSize:Math.max(1,rows.length);
 const pageCount=Math.max(1,Math.ceil(rows.length/size));
 const page=Math.max(0,Math.min(pageCount-1,Number.isInteger(requestedPage)?requestedPage:0));
 return {page,pageCount,items:rows.slice(page*size,(page+1)*size)};
}
/** Optional next-word suggestions after a starter. Only configured labels are proposed;
 * never learn from conversations, transmit text, or change the symbol board. */
export function memberNextWords(items,message,limit=4){
 const text=String(message??"").trim().toLowerCase();
 const categories=text==="i want"?["needs","leisure","places"]:text==="i need"?["needs","support","regulation"]:text==="i feel"?["feelings"]:text==="go"?["places"]:[];
 if(!categories.length||!Array.isArray(items))return [];
 const seen=new Set();
 return items.filter(item=>{
  const label=String(item?.label??"").trim().toLowerCase();
  if(!label||!categories.includes(item.category)||seen.has(label))return false;
  seen.add(label);return true;
 }).slice(0,Math.max(0,Math.min(8,Number.isInteger(limit)?limit:4)));
}

/** Prefer an exact configured phrase continuation over concatenating unrelated full
 * expressions. A bare configured word can be selected as a word. */
export function memberPhraseContinuations(items,message,limit=4){
 const starter=String(message??"").trim().replace(/\s+/g," ");
 const prefix=starter.toLowerCase()+" ";
 const seen=new Set(),result=[];
 // Filter for actual phrase compatibility before limiting the results. A long
 // category of unrelated full phrases must not hide a valid continuation.
 const categories=starter.toLowerCase()==="i want"?["needs","leisure","places"]:starter.toLowerCase()==="i need"?["needs","support","regulation"]:starter.toLowerCase()==="i feel"?["feelings"]:starter.toLowerCase()==="go"?["places"]:[];
 if(!categories.length||!Array.isArray(items))return [];
 for(const item of items){
  if(!item||!categories.includes(item.category))continue;
  const label=String(item.label??"").trim(),phrase=String(item.phraseText??label).trim().replace(/\s+/g," ");
  const suffix=phrase.toLowerCase().startsWith(prefix)?phrase.slice(prefix.length):phrase.toLowerCase()===label.toLowerCase()?label:"";
  if(!suffix||seen.has(suffix.toLowerCase()))continue;
  seen.add(suffix.toLowerCase());result.push({...item,continuation:suffix});
 }
 return result.slice(0,Math.max(0,Math.min(8,Number.isInteger(limit)?limit:4)));
}

/** Opt-in keyboard switch mappings scoped to a focused scanning surface.
 * Ignore modifiers, repeats and editable controls; never intercept global typing. */
export function aacSwitchAction(event){
 if(!event||event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target!==event.currentTarget)return null;
 if(event.key==="ArrowRight")return "next";
 if(event.key==="ArrowLeft")return "previous";
 if(event.key==="Enter"||event.key===" ")return "select";
 return null;
}

/** Derive every configured category without discarding imported custom vocabulary. */
export function memberBoardCategories(items,definitions){
 const ids=new Set((Array.isArray(items)?items:[]).map(item=>item?.category||"custom"));
 const known=(Array.isArray(definitions)?definitions:[]).filter(category=>ids.has(category.id));
 const knownIds=new Set(known.map(category=>category.id));
 return [...known,...[...ids].filter(id=>!knownIds.has(id)).map(id=>({id,label:"Other"}))];
}

/** Quick access projects only existing personalized vocabulary, never fabricates
 * or changes a phrase. Fixed slots are ordered by communicative purpose. */
export function memberEssentialChoices(items,reduced=false){
 const rows=Array.isArray(items)?items:[];
 const norm=value=>String(value??"").trim().toLowerCase().replace(/\s+/g," ");
 const slots=[["help","i need help"],["no","no thank you"],["yes"],["stop","please stop"],["break","i need a break"],["all done","i am done"]];
 const result=[];
 for(const phrases of slots){
  const row=rows.find(item=>item&&phrases.includes(norm(item.phraseText||item.label)));
  if(row)result.push(row);
 }
 return result.slice(0,reduced===true?2:6);
}
