/** Pure visible-question projection, answer validation and editing. */
import {createMeasurement,numericValue} from "./measurement.js";
import {own} from "./conditionalFormSchema.js";
// Return ordered applicable question/depth pairs for supplied answers.
/** Return ordered question/depth pairs for the currently selected branches; assumes a validated template. */
export function visibleQuestions(template,answers={}) {
  const out=[];
  // Recursively descend only into selected option branches.
  function visit(questions,depth) {
    // Append applicable questions in declared order.
    for(const q of questions) {
      out.push({question:q,depth});
      if(q.type==="choice"&&own(answers,q.id)) {
        // Match the selected answer against allowed options.
        const option=q.options.find(o=>o.value===answers[q.id]);
        if(option?.questions) visit(option.questions,depth+1);
      }
    }
  }
  // Begin at the root.
  visit(template.questions,0); return out;
}
// Switching a parent response removes inactive descendants, including required
// fields. Submission also independently excludes any injected hidden answers.
// Return own answers only for visible question IDs.
/** Project only own answers whose IDs are currently visible. Hidden data never survives this projection. */
export function pruneAnswers(template,answers) {
  // Filter and map visible questions to a new answer object in schema order.
  return Object.fromEntries(visibleQuestions(template,answers).filter(({question:q})=>own(answers,q.id)).map(({question:q})=>[q.id,answers[q.id]]));
}
// Accept edits only for visible IDs and prune newly hidden descendants.
/** Apply a visible answer edit and prune descendants after the edit; hidden ID injection is rejected. */
export function updateAnswer(template,answers,id,value) {
  // Check pre-edit visibility before applying the value.
  if(!visibleQuestions(template,answers).some(({question})=>question.id===id)) return pruneAnswers(template,answers);
  return pruneAnswers(template,{...answers,[id]:value});
}
// Detect absent or empty values, recursively examining quantity input; zero is valid.
function isBlank(value) {
  return value===undefined||value===null||(typeof value==="string"&&!value.trim())||
    (typeof value==="object"&&value!==null&&own(value,"value")&&isBlank(value.value));
}
// Return normalized applicable answers, per-ID errors and validity.
/** Return applicable normalized values, keyed validation errors and a validity flag. Preserve zero, canonicalize quantities and reject invalid bounds. */
export function validateAnswers(template,rawAnswers={}) {
  const answers={}, errors={};
  // Validate visible questions independently in schema order.
  for(const {question:q} of visibleQuestions(template,rawAnswers)) {
    const raw=own(rawAnswers,q.id)?rawAnswers[q.id]:undefined;
    if(isBlank(raw)) {if(q.required)errors[q.id]="Required";continue;}
    try {
      let value;
      if(q.type==="choice") {
        // Check that the supplied choice is allowed.
        if(!q.options.some(o=>o.value===raw))throw Error("Choose a valid option");
        value=raw;
      } else if(q.type==="text") {
        if(typeof raw!=="string"||raw.length>10000)throw Error("Enter text (maximum 10,000 characters)");
        value=raw.trim();
      } else if(q.type==="quantity") {
        if(!raw||!q.units.includes(raw.unit))throw Error("Choose a valid unit");
        value=createMeasurement(raw.value,raw.unit);
        if((q.min!==undefined&&value.normalizedValue<q.min)||(q.max!==undefined&&value.normalizedValue>q.max))throw Error("Quantity outside allowed range");
      } else {
        value=numericValue(raw);
        if((q.type==="count"||q.type==="duration")&&(!Number.isSafeInteger(value)||value<0))throw Error("Enter a nonnegative whole number");
        if((q.min!==undefined&&value<q.min)||(q.max!==undefined&&value>q.max))throw Error("Number outside allowed range");
      }
      answers[q.id]=value;
    } catch(error) {errors[q.id]=error.message;}
  }
  return {answers,errors,valid:Object.keys(errors).length===0};
}
// Stepper actions obey the same nonnegative integer bounds as validation.
// Return a bounded nonnegative integer step without mutating the question.
/** Step within integer bounds; return a value without mutating the question. */
export function adjustCount(question,value,direction){
 const min=Math.max(0,Math.ceil(question.min??0)),max=Math.min(Number.MAX_SAFE_INTEGER,Math.floor(question.max??Number.MAX_SAFE_INTEGER));
 const n=Number(value),current=Number.isSafeInteger(n)?n:min;
 return Math.min(max,Math.max(min,current+(direction<0?-1:1)));
}
