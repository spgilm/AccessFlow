import test from "node:test";
import assert from "node:assert/strict";
import {isPresentationHidden} from "../src/utils/presentationVisibility.js";
test("nested disclosures, hidden routes and inert contexts block presentation effects",()=>{
 const doc={visibilityState:"visible"},outer={tagName:"DETAILS",open:true},inner={tagName:"DETAILS",open:true,parentElement:outer};
 const element={ownerDocument:doc,parentElement:inner};
 assert.equal(isPresentationHidden(element),false);
 for(const node of [inner,outer]){
  node.open=false;assert.equal(isPresentationHidden(element),true);
  node.open=true;assert.equal(isPresentationHidden(element),false);
 }
 outer.hidden=true;assert.equal(isPresentationHidden(element),true);
 outer.hidden=false;inner.inert=true;assert.equal(isPresentationHidden(element),true);
 inner.inert=false;assert.equal(isPresentationHidden(element),false);
});
test("background document blocks presentation independently of disclosure state",()=>{
 const element={ownerDocument:{visibilityState:"hidden"}};
 assert.equal(isPresentationHidden(element),true);
 element.ownerDocument.visibilityState="visible";
 assert.equal(isPresentationHidden(element),false);
 assert.equal(isPresentationHidden(null),false);
});
