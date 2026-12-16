import test from "node:test";
import assert from "node:assert/strict";
import {practiceTopics,practiceChoices,practiceFeedback,practiceTopicPage} from "../src/utils/memberPractice.js";
for(const topic of practiceTopics)test("practice "+topic.id+" preserves correct answer and offers retry",()=>{const before=JSON.stringify(topic);assert.equal(practiceFeedback(topic,topic.answer).correct,true);assert.equal(practiceFeedback(topic,(topic.answer+1)%3).correct,false);assert.equal(practiceChoices(topic,true).length,2);assert.ok(practiceChoices(topic,true).some(c=>c.index===topic.answer));assert.equal(JSON.stringify(topic),before);});
test("practice topics have distinct identities",()=>assert.equal(new Set(practiceTopics.map(t=>t.id)).size,practiceTopics.length));
test("invalid selection is not evaluated",()=>{assert.equal(practiceFeedback(practiceTopics[0],null),null);assert.equal(practiceFeedback(practiceTopics[0],9),null);});
test("missing topic safely produces no choices or feedback",()=>{assert.deepEqual(practiceChoices(null),[]);assert.equal(practiceFeedback(null,0),null);});
test("normal choices preserve stable source indexes",()=>assert.deepEqual(practiceChoices(practiceTopics[0]).map(c=>c.index),[0,1,2]));

test("reduced practice topics are all reachable in stable pairs",()=>{
 const pages=Array.from({length:4},(_,i)=>practiceTopicPage(practiceTopics,true,i));
 assert.ok(pages.every(p=>p.pageCount===4&&p.items.length===2));
 assert.deepEqual(pages.flatMap(p=>p.items.map(t=>t.id)),practiceTopics.map(t=>t.id));
});
test("practice topic paging clamps invalid and stale indexes",()=>{
 assert.equal(practiceTopicPage(practiceTopics,true,-5).page,0);
 assert.equal(practiceTopicPage(practiceTopics,true,99).page,3);
 assert.equal(practiceTopicPage(practiceTopics,true,1.5).page,0);
 assert.deepEqual(practiceTopicPage(practiceTopics,false,3).items,practiceTopics);
});
test("empty practice topic lists have a safe empty page",()=>{
 assert.deepEqual(practiceTopicPage([],true,4),{page:0,pageCount:1,items:[]});
});
