import test from "node:test";
import assert from "node:assert/strict";
import {memberBoardChoices,memberGameDetails} from "../src/utils/memberExperience.js";
const rows=Object.freeze([{id:"a",category:"core"},{id:"b",category:"food",isFavorite:true},{id:"c",category:"core",isFavorite:true},{id:"d"}].map(Object.freeze));
test("favorite vocabulary spans categories without changing configured items",()=>{const before=JSON.stringify(rows);assert.deepEqual(memberBoardChoices(rows,"core",true).map(x=>x.id),["b","c"]);assert.equal(JSON.stringify(rows),before);});
test("regular category keeps favorites first and other words available",()=>{assert.deepEqual(memberBoardChoices(rows,"core").map(x=>x.id),["c","a"]);assert.deepEqual(memberBoardChoices(rows,"custom").map(x=>x.id),["d"]);});
test("all and empty vocabulary views are safe",()=>{assert.equal(memberBoardChoices(rows,"all").length,4);assert.deepEqual(memberBoardChoices(null,"all",true),[]);});
test("all eight game descriptions are meaningful and unknown IDs safe",()=>{for(const id of ["rps","wheel","word","ttt","snake","dino","memory","float"])assert.ok(memberGameDetails(id).symbol&&memberGameDetails(id).description);assert.equal(memberGameDetails("toString").symbol,"");});

import {generateActivityFromTask,previewTaskSteps} from "../src/services/taskGenerator.js";
test("automatic task preview exactly matches generated labels and preserves incomplete steps",async()=>{
 for(const task of ["brush teeth","wash hands","make a snack","set the table","do laundry","pack lunch","make bed","tidy room","unfamiliar task"]){
  const preview=previewTaskSteps(task),generated=await generateActivityFromTask(task);
  assert.deepEqual(generated.steps.map(s=>s.label),preview.steps.map(s=>s.label));
  assert.ok(generated.steps.every(s=>!s.completed));
  assert.equal(generated.completed,false);
 }
 assert.equal(previewTaskSteps(" ").kind,"empty");
 assert.equal(previewTaskSteps("unfamiliar task").kind,"fallback");
});
test("daily living task aliases resolve to the same authored steps",()=>{
 for(const [alias,canonical] of [["make snack","make a snack"],["set table","set the table"],["laundry","do laundry"],["make the bed","make bed"],["clean room","tidy room"],["wash my hands","wash hands"],["brush my teeth","brush teeth"]]){
  assert.deepEqual(previewTaskSteps(alias),previewTaskSteps(canonical));
 }
});
test("member supplied task steps override suggestions in their exact order",async()=>{
 const generated=await generateActivityFromTask("make a snack",{customSteps:["  Choose my snack  ","","Ask for help if needed","Clean up"]});
 assert.deepEqual(generated.steps.map(s=>s.label),["Choose my snack","Ask for help if needed","Clean up"]);
 assert.ok(generated.steps.every(s=>!s.completed));
});

import {memberWordSuggestions,memberScanIndex} from "../src/utils/memberExperience.js";
test("local vocabulary suggestions preserve configured order and require an explicit prefix",()=>{
 const vocabulary=Object.freeze([{id:"a",label:"Water"},{id:"b",label:"Wait"},{id:"c",label:"Water"},{id:"d",label:"Go",phraseText:"Go home"}].map(Object.freeze));
 const before=JSON.stringify(vocabulary);
 assert.deepEqual(memberWordSuggestions(vocabulary,"wa").map(x=>x.id),["a","b"]);
 assert.deepEqual(memberWordSuggestions(vocabulary,"GO").map(x=>x.id),["d"]);
 assert.deepEqual(memberWordSuggestions(vocabulary,""),[]);
 assert.deepEqual(memberWordSuggestions(vocabulary,"wa",1).map(x=>x.id),["a"]);
 assert.equal(JSON.stringify(vocabulary),before);
});
test("manual scanning wraps and is safe for empty pages",()=>{
 for(let i=0;i<4;i++){assert.equal(memberScanIndex(i,4),(i+1)%4);assert.equal(memberScanIndex(i,4,-1),(i+3)%4);}
 assert.equal(memberScanIndex(7,0),0);
});

import {memberAacPage,memberNextWords} from "../src/utils/memberExperience.js";
import {boardPhotoInputAllowed} from "../src/services/imageProvider.js";
test("every configured word remains reachable in stable order across AAC page sizes",()=>{
 const rows=Object.freeze(Array.from({length:19},(_,i)=>Object.freeze({id:i,label:"Word "+i})));
 for(const reduced of [true,false])for(const size of [0,4,8,12]){
  const page=memberAacPage(rows,reduced,size);
  const all=Array.from({length:page.pageCount},(_,i)=>memberAacPage(rows,reduced,size,i).items).flat();
  assert.deepEqual(all,rows);
  assert.equal(memberAacPage(rows,reduced,size,-3).page,0);
  assert.equal(memberAacPage(rows,reduced,size,999).page,page.pageCount-1);
 }
 assert.equal(memberAacPage([],false,8).pageCount,1);
});
test("starter suggestions use only configured words, without changing the board",()=>{
 const rows=Object.freeze([{id:"a",label:"Water",category:"needs"},{id:"b",label:"Happy",category:"feelings"},{id:"c",label:"Park",category:"places"},{id:"d",label:"Water",category:"needs"}].map(Object.freeze));
 assert.deepEqual(memberNextWords(rows,"I need").map(x=>x.id),["a"]);
 assert.deepEqual(memberNextWords(rows,"I feel").map(x=>x.id),["b"]);
 assert.deepEqual(memberNextWords(rows,"go").map(x=>x.id),["c"]);
 assert.deepEqual(memberNextWords(rows,"unrelated private text"),[]);
 assert.equal(rows.length,4);
});
test("photo input accepts only bounded raster files",()=>{
 for(const [file,expected] of [[{type:"image/png",size:1024},true],[{type:"image/jpeg",size:8*1024*1024},true],[{type:"image/webp",size:1},true],[{type:"image/svg+xml",size:100},false],[{type:"image/png",size:0},false],[{type:"image/png",size:8*1024*1024+1},false],[{type:"image/png",size:Infinity},false],[null,false]])assert.equal(boardPhotoInputAllowed(file),expected);
});

test("work, household and transportation suggestions match generated activity steps",async()=>{
 for(const task of ["pack for work","put clothes away","prepare for a bus ride","put away dishes"]){
  const preview=previewTaskSteps(task),activity=await generateActivityFromTask(task);
  assert.equal(preview.kind,"template");
  assert.equal(preview.steps.length,5);
  assert.deepEqual(activity.steps.map(s=>s.label),preview.steps.map(s=>s.label));
  assert.ok(activity.steps.every(s=>!s.completed));
 }
});
