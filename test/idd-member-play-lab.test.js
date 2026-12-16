import test from "node:test";
import assert from "node:assert/strict";
import {SHOP_BUDGET,shopItems,initialShop,shopTotal,shopAction,initialGarden,gardenAction,initialMosaic,mosaicAction,initialMosaicHistory,mosaicHistoryAction,MOSAIC_UNDO_LIMIT} from "../src/utils/memberPlayLab.js";
test("shop adds distinct goods and calculates exact change",()=>{let s=initialShop();s=shopAction(s,{type:"add",id:"apple"});s=shopAction(s,{type:"add",id:"bread"});assert.equal(shopTotal(s),5);assert.equal(SHOP_BUDGET-shopTotal(s),5);});
test("shop cannot exceed pretend budget",()=>{let s=initialShop();for(let i=0;i<12;i++)s=shopAction(s,{type:"add",id:"milk"});assert.equal(shopTotal(s),8);assert.equal(s.basket.length,2);});
test("shop removes one copy without modifying original basket",()=>{let s={basket:["apple","apple"],paid:false};const next=shopAction(s,{type:"remove",id:"apple"});assert.equal(next.basket.length,1);assert.equal(s.basket.length,2);});
test("empty basket cannot pay",()=>{const s=initialShop();assert.equal(shopAction(s,{type:"pay"}),s);});
test("paid basket is immutable until reset",()=>{let s=shopAction(initialShop(),{type:"add",id:"water"});s=shopAction(s,{type:"pay"});assert.equal(s.paid,true);assert.equal(shopAction(s,{type:"add",id:"bread"}),s);assert.deepEqual(shopAction(s,{type:"reset"}),initialShop());});
test("unknown goods do not change state",()=>{const s=initialShop();assert.equal(shopAction(s,{type:"add",id:"unknown"}),s);assert.equal(shopItems.length,4);});
test("garden plants in only the selected pot",()=>{const g=initialGarden(),n=gardenAction(g,{type:"plant",index:1,plant:"tulip"});assert.deepEqual(n.map(b=>b.stage),[0,1,0]);assert.deepEqual(g,initialGarden());});
test("garden grows from seed to sprout to flower without time limits",()=>{let g=gardenAction(initialGarden(),{type:"plant",index:0,plant:"sunflower"});g=gardenAction(g,{type:"water",index:0});assert.equal(g[0].stage,2);g=gardenAction(g,{type:"water",index:0});assert.equal(g[0].stage,3);assert.equal(gardenAction(g,{type:"water",index:0}),g);});
test("garden invalid actions and watering empty pots are harmless",()=>{const g=initialGarden();assert.equal(gardenAction(g,{type:"water",index:0}),g);assert.equal(gardenAction(g,{type:"plant",index:5,plant:"tulip"}),g);assert.equal(gardenAction(g,{type:"plant",index:0,plant:"bad"}),g);});
test("garden supports clear and reset",()=>{const g=gardenAction(initialGarden(),{type:"plant",index:0,plant:"tulip"});assert.deepEqual(gardenAction(g,{type:"clear",index:0}),initialGarden());assert.deepEqual(gardenAction(g,{type:"reset"}),initialGarden());});
test("mosaic paint and erase preserve previous state",()=>{const m=initialMosaic(),n=mosaicAction(m,{type:"paint",index:3,shape:"heart"});assert.equal(n[3],"heart");assert.equal(m[3],null);assert.deepEqual(mosaicAction(n,{type:"paint",index:3,shape:"erase"}),m);});
test("mosaic arbitrary shapes, reset and invalid positions",()=>{const m=initialMosaic();assert.equal(mosaicAction(m,{type:"paint",index:-1,shape:"star"}),m);assert.equal(mosaicAction(m,{type:"paint",index:0,shape:"bad"}),m);assert.deepEqual(mosaicAction(mosaicAction(m,{type:"paint",index:8,shape:"circle"}),{type:"reset"}),m);});

test("creative picture undo restores edits and reset without mutating earlier snapshots",()=>{
 const initial=initialMosaicHistory();
 const painted=mosaicHistoryAction(initial,{type:"paint",index:0,shape:"heart"});
 const reset=mosaicHistoryAction(painted,{type:"reset"});
 const undone=mosaicHistoryAction(reset,{type:"undo"});
 assert.deepEqual(undone.cells,painted.cells);
 assert.deepEqual(mosaicHistoryAction(undone,{type:"undo"}).cells,initial.cells);
 assert.equal(initial.cells[0],null);assert.equal(painted.cells[0],"heart");
});
test("creative picture history is bounded and does not retain no-op actions",()=>{
 let state=initialMosaicHistory();assert.equal(mosaicHistoryAction(state,{type:"undo"}),state);
 assert.equal(mosaicHistoryAction(state,{type:"reset"}),state);
 for(let i=0;i<50;i++)state=mosaicHistoryAction(state,{type:"paint",index:0,shape:i%2?"heart":"star"});
 assert.equal(state.past.length,MOSAIC_UNDO_LIMIT);
 assert.equal(mosaicHistoryAction(state,{type:"paint",index:0,shape:"heart"}),state);
});
