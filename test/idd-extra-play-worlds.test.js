import test from "node:test";import assert from "node:assert/strict";
import {initialPizza,pizzaAction,petAction,busAction,stops,initialRoom,roomAction,initialPuzzle,puzzleAction,initialColor,colorAction,initialCafe,cafeAction,addNote,visitScenarios,initialVisit,visitAction,visitMessage,visitFollowups,visitNextPlaces,initialTogether,togetherAction,togetherShapes,initialHome,homeAction,homeRooms,homeDecor,homeInteractions,initialStory,storyAction,storyChoices,neighborhoodPlaces,neighborhoodTravel,initialNeighborhood,neighborhoodAction,makePlayPreferenceSnapshot,readPlayPreferenceSnapshot} from "../src/utils/extraPlayWorlds.js";
test("pizza toggles toppings without mutation",()=>{const s=initialPizza(),n=pizzaAction(s,{type:"toggle",id:"cheese"});assert.deepEqual(s.toppings,[]);assert.deepEqual(n.toppings,["cheese"]);assert.deepEqual(pizzaAction(n,{type:"toggle",id:"cheese"}),s);});
test("pizza baking is optional and can restart",()=>{const s=pizzaAction(initialPizza(),{type:"bake"});assert.equal(s.baked,true);assert.equal(pizzaAction(s,{type:"toggle",id:"tomato"}),s);assert.deepEqual(pizzaAction(s,{type:"reset"}),initialPizza());});
test("pet has no decay, penalty or required actions",()=>{const s={last:null,count:0};assert.deepEqual(petAction(s,"feed"),{last:"feed",count:1});assert.equal(petAction(s,"unknown"),s);});
test("bus routes wrap safely and are reversible",()=>{assert.equal(busAction(0,"back"),stops.length-1);assert.equal(busAction(stops.length-1,"next"),0);assert.equal(busAction(2,"reset"),0);});
test("room accepts only chosen furnishings and supports erase",()=>{const s=initialRoom(),n=roomAction(s,{type:"place",index:1,item:"lamp"});assert.equal(n[1],"lamp");assert.equal(s[1],null);assert.deepEqual(roomAction(n,{index:1,item:null}),s);assert.equal(roomAction(s,{index:9,item:"lamp"}),s);});
test("picture pairs match without a timer",()=>{let s=puzzleAction(initialPuzzle(),{type:"flip",index:0});s=puzzleAction(s,{type:"flip",index:5});assert.deepEqual(s.matched,[0,5]);assert.deepEqual(s.open,[]);assert.equal(puzzleAction(s,{type:"flip",index:0}),s);});
test("picture mismatch waits for voluntary retry",()=>{let s=puzzleAction(initialPuzzle(),{type:"flip",index:0});s=puzzleAction(s,{type:"flip",index:1});assert.deepEqual(s.open,[0,1]);assert.equal(puzzleAction(s,{type:"flip",index:2}),s);assert.deepEqual(puzzleAction(s,{type:"close"}),initialPuzzle());});
test("coloring supports arbitrary colors and erase",()=>{const s=initialColor(),n=colorAction(s,{index:2,color:"pink"});assert.equal(n[2],"pink");assert.equal(s[2],null);assert.deepEqual(colorAction(n,{index:2,color:null}),s);assert.equal(colorAction(s,{index:2,color:"unknown"}),s);});
test("cafe order is bounded and undo is voluntary",()=>{let s=initialCafe();for(let i=0;i<8;i++)s=cafeAction(s,{type:"add",id:"cup"});assert.equal(s.order.length,4);assert.equal(cafeAction(s,{type:"undo"}).order.length,3);});
test("cafe serves only a nonempty pretend order and resets",()=>{const s=initialCafe();assert.equal(cafeAction(s,{type:"serve"}),s);const n=cafeAction(cafeAction(s,{type:"add",id:"bread"}),{type:"serve"});assert.equal(n.served,true);assert.equal(cafeAction(n,{type:"undo"}),n);assert.deepEqual(cafeAction(n,{type:"reset"}),s);});
test("music uses original individual notes and bounded history",()=>{let s=[];for(let i=0;i<20;i++)s=addNote(s,"C");assert.equal(s.length,8);assert.equal(addNote(s,"bad"),s);});

for(const [place,scene] of Object.entries(visitScenarios)){
 test("simulated visit "+place+" supports all choices, help, pause, reversal and exit",()=>{
  const start=visitAction(initialVisit(),{type:"start",place});
  assert.equal(start.phase,"arrive");
  assert.equal(visitMessage(start),scene.prompt);
  for(const option of [...scene.choices,{id:"help"}]){
   const before=JSON.stringify(start);
   const next=visitAction(start,option.id==="help"?{type:"help"}:{type:"choose",id:option.id});
   assert.equal(next.phase,"response");
   assert.ok(visitMessage(next));
   assert.equal(JSON.stringify(start),before);
   assert.deepEqual(visitAction(next,{type:"back"}),start);
   assert.equal(visitAction(next,{type:"leave"}).phase,"finished");
   const paused=visitAction(next,{type:"pause"});
   assert.equal(paused.phase,"pause");
   assert.deepEqual(visitAction(paused,{type:"back"}),start);
   assert.equal(visitAction(paused,{type:"leave"}).phase,"finished");
  }
  assert.equal(visitAction(start,{type:"choose",id:"unknown"}),start);
  const finished=visitAction(start,{type:"leave"});
  assert.equal(visitAction(finished,{type:"help"}),finished);
  assert.deepEqual(visitAction(finished,{type:"reset"}),initialVisit());
 });
}
test("unknown visit destinations are ignored and fresh sessions are isolated",()=>{
 const a=initialVisit(),b=initialVisit();
 assert.equal(visitAction(a,{type:"start",place:"unknown"}),a);
 const first=visitAction(a,{type:"start",place:"shop"});
 assert.equal(first.place,"shop");
 assert.deepEqual(b,initialVisit());
});

for(const [place,followups] of Object.entries(visitFollowups)){
 test("connected visit "+place+" supports each optional follow-up and travel",()=>{
  const start=visitAction(initialVisit(),{type:"start",place});
  assert.deepEqual(visitNextPlaces(start),[]);
  const response=visitAction(start,{type:"choose",id:visitScenarios[place].choices[0].id});
  assert.equal(visitAction(response,{type:"followup",id:"unknown"}),response);
  for(const option of followups){
   const next=visitAction(response,{type:"followup",id:option.id});
   assert.equal(next.phase,"followup");
   assert.equal(visitMessage(next),option.reply);
   assert.deepEqual(visitAction(next,{type:"back"}),start);
   assert.equal(visitAction(next,{type:"pause"}).phase,"pause");
   const done=visitAction(next,{type:"leave"});
   assert.equal(done.phase,"finished");
   const destinations=visitNextPlaces(done);
   assert.equal(destinations.length,2);
   for(const destination of destinations){
    assert.notEqual(destination.id,place);
    assert.deepEqual(visitAction(done,{type:"start",place:destination.id}),{place:destination.id,phase:"arrive",choice:null});
   }
  }
 });
}
test("shared picture alternates turns, supports passing, erasing and resetting",()=>{
 const initial=initialTogether();
 let state=initial;
 for(let i=0;i<6;i++){
  const previous=state;
  state=togetherAction(state,{type:"place",index:i,shape:togetherShapes[i%3]});
  assert.equal(state.turn,1-previous.turn);
  assert.equal(state.cells[i],togetherShapes[i%3]);
  assert.equal(previous.cells[i],null);
 }
 assert.deepEqual(initial.cells,Array(6).fill(null));
 const pass=togetherAction(state,{type:"pass"});
 assert.equal(pass.turn,1-state.turn);
 assert.deepEqual(pass.cells,state.cells);
 const erase=togetherAction(pass,{type:"place",index:0,shape:null});
 assert.equal(erase.cells[0],null);
 assert.equal(pass.cells[0],"star");
 assert.deepEqual(togetherAction(erase,{type:"reset"}),initialTogether());
});
test("shared picture ignores invalid input without advancing turns",()=>{
 const initial=initialTogether();
 for(const action of [{type:"place",index:-1,shape:"star"},{type:"place",index:6,shape:"star"},{type:"place",index:0,shape:"unknown"},{type:"unknown"},null]){
  assert.equal(togetherAction(initial,action),initial);
 }
});

for(const [room,config] of Object.entries(homeRooms)){
 test("home "+room+" has independent reversible objects and decorations",()=>{
  const state=homeAction(initialHome(),{type:"visit",room});
  for(const item of config.objects)for(const index of [0,1]){
   const next=homeAction(state,{type:"place",index,item});
   assert.equal(next.rooms[room].objects[index],item);
   assert.equal(state.rooms[room].objects[index],null);
   assert.equal(homeAction(next,{type:"interact",index}).message,homeInteractions[item]);
   assert.equal(homeAction(next,{type:"place",index,item:null}).rooms[room].objects[index],null);
   for(const other of Object.keys(homeRooms).filter(id=>id!==room))assert.equal(next.rooms[other],state.rooms[other]);
  }
  for(const decor of homeDecor){
   const decorated=homeAction(state,{type:"decorate",item:decor});
   assert.equal(decorated.rooms[room].decor,decor);
   assert.equal(homeAction(decorated,{type:"decorate",item:null}).rooms[room].decor,null);
  }
  for(const invalid of [{type:"place",index:9,item:"lamp"},{type:"place",index:0,item:"unknown"},{type:"decorate",item:"unknown"},{type:"visit",room:"unknown"}])assert.equal(homeAction(state,invalid),state);
 });
}
test("home retains each room across visits and resets only on request",()=>{
 const initial=initialHome();
 let state=homeAction(initial,{type:"place",index:0,item:"lamp"});
 state=homeAction(state,{type:"visit",room:"kitchen"});
 state=homeAction(state,{type:"place",index:0,item:"cup"});
 state=homeAction(state,{type:"visit",room:"living"});
 assert.equal(state.rooms.living.objects[0],"lamp");
 assert.equal(state.rooms.kitchen.objects[0],"cup");
 assert.equal(homeAction(state,{type:"rest"}).rooms,state.rooms);
 assert.deepEqual(homeAction(state,{type:"reset"}),initial);
});
test("story allows six pictures, passing, undo and restart without mutation",()=>{
 const initial=initialStory();let state=initial;
 for(const choice of storyChoices){
  const next=storyAction(state,{type:"add",id:choice.id});
  assert.equal(next.pages.length,state.pages.length+1);
  assert.equal(next.turn,1-state.turn);state=next;
 }
 assert.equal(initial.pages.length,0);
 assert.equal(storyAction(state,{type:"add",id:"home"}),state);
 assert.equal(storyAction(state,{type:"pass"}).pages,state.pages);
 assert.equal(storyAction(state,{type:"undo"}).pages.length,5);
 assert.deepEqual(storyAction(state,{type:"reset"}),initial);
 assert.equal(storyAction(initial,{type:"add",id:"unknown"}),initial);
});

for(const destination of neighborhoodPlaces){
 test("neighborhood "+destination.id+" supports all travel modes and voluntary cancellation",()=>{
  for(const mode of neighborhoodTravel){
   const start=initialNeighborhood();
   const chosen=neighborhoodAction(start,{type:"choose",id:destination.id});
   assert.equal(chosen.phase,"travel");
   assert.equal(neighborhoodAction(chosen,{type:"arrive"}),chosen);
   const ready=neighborhoodAction(chosen,{type:"mode",id:mode.id});
   assert.equal(ready.mode,mode.id);
   assert.deepEqual(neighborhoodAction(ready,{type:"back"}),chosen);
   assert.deepEqual(neighborhoodAction(ready,{type:"cancel"}),start);
   const arrived=neighborhoodAction(ready,{type:"arrive"});
   assert.deepEqual(arrived,{place:destination.id,destination:null,mode:null,phase:"choose"});
   assert.equal(start.destination,null);
   assert.equal(neighborhoodAction(arrived,{type:"arrive"}),arrived);
  }
 });
}
test("neighborhood consecutive trips retain the last destination and reject invalid actions",()=>{
 let state=initialNeighborhood();
 for(const id of ["park","library","garden","home"]){
  const previous=state;
  const pending=neighborhoodAction(state,{type:"choose",id});
  assert.equal(pending.place,previous.place);
  assert.equal(neighborhoodAction(pending,{type:"mode",id:"unknown"}),pending);
  state=neighborhoodAction(neighborhoodAction(pending,{type:"mode",id:"direct"}),{type:"arrive"});
  assert.equal(state.place,id);
 }
 assert.equal(neighborhoodAction(state,{type:"choose",id:"unknown"}),state);
 assert.deepEqual(neighborhoodAction(state,{type:"reset"}),initialNeighborhood());
});
const preferenceFixture={avatar:{color:"blue",accessory:"none",skin:"peach",hair:"short",shirt:"navy",mobility:"none"},favorites:["room","room","bus"],clinicalNote:"not allowed"};
test("decorative preference snapshot strips unrelated data and deduplicates favorites",()=>{
 const scope={workspaceId:"workspace-a",profileId:"member-a"};
 const saved=makePlayPreferenceSnapshot(scope,preferenceFixture);
 assert.deepEqual(saved.favorites,["room","bus"]);
 assert.deepEqual(Object.keys(saved).sort(),["avatar","favorites","profileId","version","workspaceId"]);
 assert.notEqual(saved.avatar,preferenceFixture.avatar);
 assert.deepEqual(readPlayPreferenceSnapshot(scope,saved),saved);
});
test("decorative preference snapshots reject cross-workspace and cross-profile restoration",()=>{
 const scope={workspaceId:"workspace-a",profileId:"member-a"};
 const saved=makePlayPreferenceSnapshot(scope,preferenceFixture);
 assert.equal(readPlayPreferenceSnapshot({...scope,profileId:"member-b"},saved),null);
 assert.equal(readPlayPreferenceSnapshot({...scope,workspaceId:"workspace-b"},saved),null);
 assert.equal(readPlayPreferenceSnapshot(scope,{...saved,version:2}),null);
 assert.equal(makePlayPreferenceSnapshot({workspaceId:"",profileId:"member-a"},preferenceFixture),null);
 assert.equal(makePlayPreferenceSnapshot(scope,{...preferenceFixture,favorites:["unknown"]}),null);
 assert.equal(makePlayPreferenceSnapshot(scope,{...preferenceFixture,avatar:{...preferenceFixture.avatar,hair:"unknown"}}),null);
});
