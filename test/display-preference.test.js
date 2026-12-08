import test from "node:test";
import assert from "node:assert/strict";
import {effectiveTextDisplay,shouldShowText,shouldShowVisuals} from "../src/data/displaySettings.js";

test("display settings retain at least one meaningful cue for every preference combination",()=>{
 for(const textDisplay of ["iconsAndWords","iconsOnly","wordsOnly"])
  for(const visualPreference of ["balanced","largeVisuals","labelFirst","labelsOnly"])
   for(const showWords of [true,false]){
    const settings={textDisplay,visualPreference,showWords};
    assert.ok(shouldShowText(settings)||shouldShowVisuals(settings),JSON.stringify(settings));
    if(visualPreference==="labelsOnly"||textDisplay==="wordsOnly"){
     assert.equal(effectiveTextDisplay(settings),"wordsOnly");
     assert.equal(shouldShowText(settings),true);
     assert.equal(shouldShowVisuals(settings),false);
    }
   }
});
test("default and legacy text preferences are resolved without mutation",()=>{
 assert.equal(effectiveTextDisplay(),"iconsAndWords");
 const settings=Object.freeze({textDisplay:"iconsOnly",visualPreference:"labelsOnly",showWords:false});
 assert.equal(effectiveTextDisplay(settings),"wordsOnly");
 assert.equal(settings.textDisplay,"iconsOnly");
 assert.equal(effectiveTextDisplay({showWords:false}),"iconsOnly");
});
