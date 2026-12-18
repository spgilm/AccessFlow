import test from "node:test";
import assert from "node:assert/strict";
import { nextWheelRotation,wheelIndexAtPointer,wheelPoint,wheelSector,wheelLabelLines,wheelChoiceArt } from "../src/utils/choiceWheel.js";
test("every choice lands at the fixed pointer after repeated spins",()=>{
  for(let count=2;count<=8;count++){
    let previous=0;
    for(let repeat=0;repeat<10;repeat++){
      for(let index=0;index<count;index++){
        const next=nextWheelRotation(previous,index,count);
        assert.ok(next-previous>=1440&&next-previous<1800);
        assert.equal(wheelIndexAtPointer(next,count),index);
        previous=next;
      }
    }
  }
});
test("reduced motion target, equal arcs and bounded label lines",()=>{
  assert.equal(wheelIndexAtPointer(nextWheelRotation(3600,5,6,0),6),5);
  assert.deepEqual(wheelPoint(0,146),[160,14]);
  assert.match(wheelSector(0,2),/^M 160 160 L 160 14 A 146 146 0 0 1 /);
  assert.deepEqual(wheelLabelLines("Music"),["Music"]);
  assert.equal(wheelLabelLines("A very long choice label",8).length,2);
  assert.throws(()=>nextWheelRotation(0,8,6));
});

test("wheel choices use meaningful known illustrations without mislabeling custom text",()=>{
 assert.deepEqual(["Music","Walk","Draw","Read","Puzzle","Break"].map(wheelChoiceArt),["music","shoe","mosaic","book","memory","calm"]);
 assert.equal(wheelChoiceArt("  READ "), "book");
 for(const label of ["New choice","constructor","__proto__","Reading",null])assert.equal(wheelChoiceArt(label),null);
});
