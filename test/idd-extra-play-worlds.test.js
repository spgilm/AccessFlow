import test from "node:test";import assert from "node:assert/strict";
import {initialPizza,pizzaAction,petAction,busAction,stops,initialRoom,roomAction,initialPuzzle,puzzleAction,initialColor,colorAction,initialCafe,cafeAction,addNote} from "../src/utils/extraPlayWorlds.js";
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

test("a single revealed picture can be voluntarily closed without losing matches",()=>{
 let s=puzzleAction(initialPuzzle(),{type:"flip",index:0});
 s=puzzleAction(s,{type:"flip",index:5});
 const open=puzzleAction(s,{type:"flip",index:1});
 const closed=puzzleAction(open,{type:"close"});
 assert.deepEqual(closed,s);
 assert.deepEqual(open.open,[1]);
 assert.deepEqual(closed.matched,[0,5]);
});
