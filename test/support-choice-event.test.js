import test from "node:test";
import assert from "node:assert/strict";
import {supportChoiceEvent} from "../src/utils/supportChoiceEvent.js";
import {repairMessages} from "../src/data/communicationRepairMessages.js";

test("shared choice event preserves existing communication payloads and source item",()=>{
 const item=Object.freeze({id:"example",label:"My words"});
 for(const [type,prefix] of [["waiting-support","Waiting reason"],["waiting-support","Waiting activity"],["communication-repair","Communication repair"],["aac-quick-phrase","Quick phrase"],["yes-no-response","Response"]]){
  const result=supportChoiceEvent(type,prefix,item);
  assert.deepEqual(result,{type,label:prefix+": My words",activityId:null,activityLabel:null});
  result.label="Changed";
  assert.equal(supportChoiceEvent(type,prefix,item).label,prefix+": My words");
 }
 assert.equal(item.label,"My words");
});

test("repair vocabulary retains prior IDs and adds unique accommodation choices",()=>{
 assert.deepEqual(repairMessages.slice(0,8).map(x=>x.id),["not-mean","try-again","ask-yes-no","give-choices","different-word","dont-know","wait","show-me"]);
 assert.deepEqual(repairMessages.slice(8).map(x=>x.id),["time-to-answer","slower-please","write-it","use-pictures"]);
 assert.equal(new Set(repairMessages.map(x=>x.id)).size,repairMessages.length);
 for(const item of repairMessages){
  assert.ok(item.label&&item.emoji);
  assert.deepEqual(supportChoiceEvent("communication-repair","Communication repair",item),{type:"communication-repair",label:"Communication repair: "+item.label,activityId:null,activityLabel:null});
 }
 assert.ok(Object.isFrozen(repairMessages)&&repairMessages.every(Object.isFrozen));
});
