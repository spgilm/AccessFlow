import test from "node:test";
import assert from "node:assert/strict";
import {sampleModule,safeVideoUrl,validateModule,assessModule,emptyTraining,publishModule,appendAttempt,normalizeTraining} from "../src/utils/training.js";
test("score is exact and unanswered assessments are rejected",()=>{
 assert.deepEqual(assessModule(sampleModule,[1,2,0]),{correct:3,total:3,passed:true});
 assert.deepEqual(assessModule(sampleModule,[1,2,1]),{correct:2,total:3,passed:false});
 assert.throws(()=>assessModule(sampleModule,[1,null,0]));
 assert.throws(()=>assessModule(sampleModule,[1,2]));
 assert.throws(()=>assessModule(sampleModule,[1,,0]));
});
test("only external HTTPS links and valid unique answer options are accepted",()=>{
 assert.equal(safeVideoUrl("https://example.org/training"),"https://example.org/training");
 assert.equal(safeVideoUrl(""),"");
 assert.throws(()=>safeVideoUrl("javascript:alert(1)"));
 assert.throws(()=>safeVideoUrl("https://user:pass@example.org/"));
 assert.throws(()=>validateModule({...sampleModule,questions:[{prompt:"Bad",options:["a","A","b"],correct:0},sampleModule.questions[0]]}));
});
test("immutable module and duplicate-safe historical attempts survive reload",()=>{
 let s=publishModule(emptyTraining(),{...sampleModule,id:"custom",title:"Custom"});
 const m=s.modules[0],input={id:"attempt",participant:"Demo staff",answers:[1,2,0],completedAt:100};
 s=appendAttempt(s,m,input);
 assert.equal(appendAttempt(s,m,input),s);
 assert.throws(()=>publishModule(s,m));
 const restored=normalizeTraining(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(restored,s);
 assert.equal(normalizeTraining({...s,attempts:[{...s.attempts[0],passed:false}]}).attempts[0].passed,true);
});
