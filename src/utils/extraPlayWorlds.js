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

/** Optional, fictional visits. Every scene offers help, pause and exit; no scores or stored events. */
export const visitScenarios=Object.freeze({
  "library": {
    "prompt": "You are at the library. What would you like to do?",
    "choices": [
      {
        "id": "book",
        "label": "Find a book",
        "art": "book",
        "reply": "You found a book to look at."
      },
      {
        "id": "quiet",
        "label": "Find a quiet seat",
        "art": "calm",
        "reply": "There is a quiet place to sit."
      }
    ]
  },
  "shop": {
    "prompt": "You are at the shop. What would you like to do?",
    "choices": [
      {
        "id": "food",
        "label": "Look for food",
        "art": "food",
        "reply": "You can look at the food shelf."
      },
      {
        "id": "browse",
        "label": "Just look around",
        "art": "shopping",
        "reply": "You can browse without buying anything."
      }
    ]
  },
  "cafe": {
    "prompt": "You are at the café. What would you like to do?",
    "choices": [
      {
        "id": "drink",
        "label": "Choose a drink",
        "art": "cup",
        "reply": "The menu has drinks to choose from."
      },
      {
        "id": "menu",
        "label": "Look at the menu",
        "art": "book",
        "reply": "You can take your time with the menu."
      }
    ]
  }
});
export function initialVisit(){return {place:null,phase:"choose",choice:null};}
export function visitAction(s,a){
 if(a?.type==="reset")return initialVisit();
 if(a?.type==="leave"&&s.place)return {...s,phase:"finished",choice:null};
 if(a?.type==="start"&&Object.hasOwn(visitScenarios,a.place))return {place:a.place,phase:"arrive",choice:null};
 const scene=s.place&&visitScenarios[s.place];
 if(!scene||s.phase==="finished")return s;
 if(a?.type==="back"&&(s.phase==="response"||s.phase==="pause"||s.phase==="followup"))return {...s,phase:"arrive",choice:null};
 if(a?.type==="pause"&&s.phase!=="pause")return {...s,phase:"pause",choice:null};
 if(a?.type==="choose"&&s.phase==="arrive"&&scene.choices.some(c=>c.id===a.id))return {...s,phase:"response",choice:a.id};
 if(a?.type==="followup"&&s.phase==="response"&&visitFollowups[s.place]?.some(c=>c.id===a.id))return {...s,phase:"followup",choice:a.id};
 if(a?.type==="help"&&s.phase==="arrive")return {...s,phase:"response",choice:"help"};
 return s;
}
export function visitMessage(s){
 if(s.phase==="choose")return "Where would you like to visit?";
 if(s.phase==="finished")return "Visit finished. You can play again whenever you want.";
 if(s.phase==="pause")return "Take your time. You can stay here or leave.";
 if(s.phase==="followup")return visitFollowups[s.place]?.find(c=>c.id===s.choice)?.reply;
 if(s.phase==="response"&&s.choice==="help")return "You can ask someone to show you or explain.";
 const scene=visitScenarios[s.place];
 return s.phase==="response"?scene?.choices.find(c=>c.id===s.choice)?.reply??scene?.prompt:scene?.prompt;
}

// Follow-up interactions are optional, not required to finish a visit.
export const visitFollowups=Object.freeze({
 library:Object.freeze([{id:"read",label:"Look at a page",art:"book",reply:"Take your time looking at the page."},{id:"return",label:"Put the book back",art:"undo",reply:"The book is back on the shelf."}]),
 shop:Object.freeze([{id:"basket",label:"Use a pretend basket",art:"shopping",reply:"Your pretend basket is ready."},{id:"skip",label:"Leave the shelf",art:"home",reply:"You do not have to buy anything."}]),
 cafe:Object.freeze([{id:"table",label:"Find a table",art:"sofa",reply:"You found a place to sit."},{id:"decline",label:"No, thank you",art:"no",reply:"You can decide not to order."}])
});
/** Move to another fictional location after a voluntary visit, with no history or score. */
export function visitNextPlaces(state){
 return state?.phase==="finished"?stops.filter(stop=>Object.hasOwn(visitScenarios,stop.id)&&stop.id!==state.place):[];
}
/** Two people may take turns decorating one fictional picture; either may skip. */
export const togetherShapes=Object.freeze(["star","heart","circle"]);
export function initialTogether(){return {cells:Array(6).fill(null),turn:0};}
export function togetherAction(state,action){
 if(action?.type==="reset")return initialTogether();
 if(action?.type==="pass")return {...state,turn:1-state.turn};
 if(action?.type!=="place"||!Number.isInteger(action.index)||action.index<0||action.index>=state.cells.length||!(action.shape===null||togetherShapes.includes(action.shape)))return state;
 return {...state,cells:state.cells.map((cell,index)=>index===action.index?action.shape:cell),turn:1-state.turn};
}

/** Fictional rooms with independent furnishings, decoration and optional object interactions. */
export const homeRooms=Object.freeze({
 living:Object.freeze({label:"Living room",art:"sofa",objects:Object.freeze(["sofa","lamp","book","plant"])}),
 kitchen:Object.freeze({label:"Kitchen",art:"food",objects:Object.freeze(["cup","bread","food","plant"])}),
 garden:Object.freeze({label:"Garden",art:"sunflower",objects:Object.freeze(["pot","sunflower","tulip","plant"])})
});
export const homeDecor=Object.freeze(["star","heart","circle"]);
export const homeInteractions=Object.freeze({sofa:"Take a seat.",lamp:"The lamp is on.",book:"Look at a book.",plant:"Look at your plant.",cup:"Choose a pretend drink.",bread:"Make some pretend toast.",food:"Choose a pretend snack.",pot:"Look at your flowerpot.",sunflower:"Enjoy your sunflower.",tulip:"Enjoy your tulip."});
export function initialHome(){
 return {room:"living",rooms:Object.fromEntries(Object.keys(homeRooms).map(id=>[id,{objects:[null,null],decor:null}])),message:"Choose a room or make it your own."};
}
/** All edits are local, reversible, and affect only the selected room. */
export function homeAction(state,action){
 if(action?.type==="reset")return initialHome();
 if(action?.type==="visit"&&Object.hasOwn(homeRooms,action.room))return {...state,room:action.room,message:homeRooms[action.room].label};
 const current=state.rooms[state.room],config=homeRooms[state.room];
 if(action?.type==="rest")return {...state,message:"Take your time. You can keep playing or leave."};
 if(action?.type==="interact"&&Number.isInteger(action.index)&&current.objects[action.index]){
  return {...state,message:homeInteractions[current.objects[action.index]]};
 }
 let next;
 if(action?.type==="place"&&Number.isInteger(action.index)&&action.index>=0&&action.index<current.objects.length&&(action.item===null||config.objects.includes(action.item))){
  next={...current,objects:current.objects.map((item,i)=>i===action.index?action.item:item)};
 }else if(action?.type==="decorate"&&(action.item===null||homeDecor.includes(action.item))){
  next={...current,decor:action.item};
 }else return state;
 return {...state,rooms:{...state.rooms,[state.room]:next},message:action.item===null?"Removed.":"Added to your room."};
}
/** A small picture story, written by one or two people, without a required ending. */
export const storyChoices=Object.freeze([
 {id:"home",label:"At home",art:"home",line:"We started at home."},
 {id:"park",label:"At the park",art:"sunflower",line:"We went to the park."},
 {id:"music",label:"Make music",art:"music",line:"We made some music."},
 {id:"book",label:"Read a book",art:"book",line:"We looked at a book."},
 {id:"rest",label:"Rest",art:"calm",line:"We took a quiet break."},
 {id:"friend",label:"Meet a friend",art:"talk",line:"We said hello to a friend."}
].map(Object.freeze));
export function initialStory(){return {pages:[],turn:0};}
export function storyAction(state,action){
 if(action?.type==="reset")return initialStory();
 if(action?.type==="pass")return {...state,turn:1-state.turn};
 if(action?.type==="undo"&&state.pages.length)return {pages:state.pages.slice(0,-1),turn:1-state.turn};
 if(action?.type==="add"&&state.pages.length<6&&storyChoices.some(choice=>choice.id===action.id))return {pages:[...state.pages,action.id],turn:1-state.turn};
 return state;
}

/** Fictional neighborhood links existing play worlds, without geolocation or travel records. */
export const neighborhoodPlaces=Object.freeze([
 {id:"home",label:"My Home",art:"home",world:"room"},
 {id:"town",label:"Town center",art:"home",world:"town"},
 {id:"park",label:"Park",art:"sunflower",world:"town",stop:"park"},
 {id:"library",label:"Library",art:"book",world:"town",stop:"library"},
 {id:"cafe",label:"Café",art:"cup",world:"cafe"},
 {id:"shop",label:"Shop",art:"shopping",world:"shop"},
 {id:"garden",label:"Garden",art:"sunflower",world:"garden"},
 {id:"kitchen",label:"Pizza kitchen",art:"pizza",world:"pizza"},
 {id:"music",label:"Music studio",art:"music",world:"music"},
 {id:"art",label:"Creative studio",art:"mosaic",world:"color"},
 {id:"puzzles",label:"Puzzle studio",art:"memory",world:"puzzle"},
 {id:"pet",label:"Visit a pet",art:"cat",world:"pet"}
].map(Object.freeze));
export const neighborhoodTravel=Object.freeze([{id:"walk",label:"Walk or roll",art:"home"},{id:"bus",label:"Take a bus",art:"bus"},{id:"direct",label:"Go straight there",art:"yes"}].map(Object.freeze));
export function initialNeighborhood(){return {place:"home",destination:null,mode:null,phase:"choose"};}
export function neighborhoodAction(s,a){
 if(a?.type==="reset")return initialNeighborhood();
 if(a?.type==="choose"&&s.phase==="choose"&&neighborhoodPlaces.some(p=>p.id===a.id))return {...s,destination:a.id,mode:null,phase:"travel"};
 if(a?.type==="mode"&&s.phase==="travel"&&neighborhoodTravel.some(m=>m.id===a.id))return {...s,mode:a.id,phase:"ready"};
 if(a?.type==="back"&&s.phase==="ready")return {...s,mode:null,phase:"travel"};
 if(a?.type==="cancel")return {...s,destination:null,mode:null,phase:"choose"};
 if(a?.type==="arrive"&&s.phase==="ready")return {place:s.destination,destination:null,mode:null,phase:"choose"};
 return s;
}
/** Only explicitly selected decorative values belong in a potential preference snapshot.
 * No storage is performed; scope must be supplied by an authenticated owning layer.
 */
export const avatarChoices=Object.freeze({color:Object.freeze(["blue","green","purple"]),accessory:Object.freeze(["none","glasses","headphones"]),skin:Object.freeze(["peach","tan","brown","deep"]),hair:Object.freeze(["short","long","bald","curly"]),shirt:Object.freeze(["navy","teal","berry"]),mobility:Object.freeze(["none","chair"])});
export function makePlayPreferenceSnapshot(scope,input){
 if(!scope||typeof scope.workspaceId!=="string"||!scope.workspaceId.trim()||typeof scope.profileId!=="string"||!scope.profileId.trim()||!input||typeof input!=="object")return null;
 const avatar={};
 for(const [key,allowed] of Object.entries(avatarChoices)){if(!allowed.includes(input.avatar?.[key]))return null;avatar[key]=input.avatar[key];}
 const validWorlds=new Set(neighborhoodPlaces.map(p=>p.world).concat(["bus","mosaic"]));
 if(!Array.isArray(input.favorites)||input.favorites.some(id=>!validWorlds.has(id)))return null;
 return {version:1,workspaceId:scope.workspaceId,profileId:scope.profileId,avatar,favorites:[...new Set(input.favorites)]};
}
export function readPlayPreferenceSnapshot(scope,value){
 if(value?.version!==1||value.workspaceId!==scope?.workspaceId||value.profileId!==scope?.profileId)return null;
 return makePlayPreferenceSnapshot(scope,value);
}
