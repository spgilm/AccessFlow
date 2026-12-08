import test from "node:test";
import assert from "node:assert/strict";
import { validateTemplate,visibleQuestions,updateAnswer,validateAnswers,createSubmission,normalizeSubmissions } from "../src/utils/conditionalForms.js";
import { conditionalFormTemplates } from "../src/data/conditionalFormTemplates.js";
const [meal,behavior,bowel]=conditionalFormTemplates;
test("all demo templates validate",()=>{for(const t of conditionalFormTemplates)assert.equal(validateTemplate(t),t);});
test("recursive branches show only applicable questions and prune hidden answers",()=>{
  let a={meal:"breakfast",participated:"yes",consumption:75,assistance:"verbal","verbal-count":2,fluid:{value:8,unit:"us_fl_oz"}};
  assert.equal(visibleQuestions(meal,a).find(x=>x.question.id==="verbal-count").depth,2);
  a=updateAnswer(meal,a,"assistance","independent");assert.equal(Object.hasOwn(a,"verbal-count"),false);
  a=updateAnswer(meal,a,"participated","no");assert.deepEqual(a,{meal:"breakfast",participated:"no"});
  assert.equal(validateAnswers(meal,a).valid,false);
  a=updateAnswer(meal,a,"reason","Declined");assert.equal(validateAnswers(meal,a).valid,true);
});
test("zero is a valid numeric answer; hidden input never submits",()=>{
  const a={meal:"breakfast",participated:"yes",consumption:0,assistance:"verbal","verbal-count":0,reason:"hidden"};
  const r=validateAnswers(meal,a);assert.equal(r.valid,true);assert.equal(r.answers.consumption,0);assert.equal(Object.hasOwn(r.answers,"reason"),false);
  assert.equal(validateAnswers(meal,{...a,consumption:101}).valid,false);
  assert.equal(validateAnswers(meal,{...a,"verbal-count":1.5}).valid,false);
});
test("quantity preserves source units and revalidates imported canonical values",()=>{
  const s=createSubmission(meal,{meal:"lunch",participated:"yes",consumption:50,assistance:"independent",fluid:{value:8,unit:"us_fl_oz"}},{id:"a",recordedAt:100});
  assert.equal(s.answers.fluid.normalizedValue,236.5882365);
  const saved=JSON.parse(JSON.stringify(s));saved.answers.fluid.normalizedValue=999;
  assert.deepEqual(normalizeSubmissions([saved,s]),[s]);assert.equal(s.templateVersion,1);
});
test("absence, occurrence and unknown are distinguished",()=>{
  assert.equal(validateAnswers(behavior,{observed:"none"}).valid,true);
  assert.equal(validateAnswers(behavior,{observed:"unknown"}).valid,false);
  assert.equal(validateAnswers(behavior,{observed:"occurred",behavior:"Example",frequency:1,duration:0}).valid,true);
  assert.equal(validateAnswers(bowel,{status:"unknown"}).valid,true);
});
test("duplicate IDs, cycles, invalid units and malformed imports are rejected",()=>{
  const dup={...meal,questions:[meal.questions[0],meal.questions[0]]};
  assert.throws(()=>validateTemplate(dup));
  const q={id:"a",label:"A",type:"choice",options:[{value:"yes",label:"Yes"}]};q.options[0].questions=[q];
  assert.throws(()=>validateTemplate({...meal,questions:[q]}));
  assert.throws(()=>validateTemplate({...meal,questions:[{id:"x",label:"X",type:"quantity",units:["mL","kg"]}]}));
  assert.deepEqual(normalizeSubmissions([null,{id:"broken"}]),[]);
});
