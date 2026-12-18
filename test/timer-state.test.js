import test from "node:test";
import assert from "node:assert/strict";
import {timerDurationSeconds,initialTimerState,timerTransition,timerActionLabel,formatTimerSeconds} from "../src/utils/timerState.js";
test("countdown normalizes invalid and fractional duration inputs",()=>{
 for(const input of [undefined,null,0,-1,NaN,Infinity,"invalid"])assert.equal(timerDurationSeconds(input),0);
 assert.equal(timerDurationSeconds(2),120);
 assert.equal(timerDurationSeconds(.025),2);
 assert.equal(formatTimerSeconds(62),"1:02");
});
test("timer supports explicit start, pause, resume and restart without mutation",()=>{
 const initial=Object.freeze(initialTimerState(2));
 assert.equal(timerActionLabel(initial),"Start");
 const started=timerTransition(initial,{type:"toggle"});
 assert.equal(timerActionLabel(started),"Pause");
 const tick=timerTransition(started,{type:"tick"});
 const paused=timerTransition(tick,{type:"toggle"});
 assert.equal(timerActionLabel(paused),"Resume");
 assert.equal(timerTransition(paused,{type:"tick"}),paused);
 const done=timerTransition(timerTransition(paused,{type:"toggle"}),{type:"tick"});
 assert.deepEqual(done,{duration:2,remaining:0,running:false});
 assert.equal(timerActionLabel(done),"Restart");
 assert.deepEqual(timerTransition(done,{type:"toggle"}),started);
 assert.deepEqual(initial,{duration:2,remaining:2,running:false});
});
test("duration reset stops and explicit restart uses current duration",()=>{
 const running=timerTransition(initialTimerState(2),{type:"restart"});
 const reset=timerTransition(running,{type:"reset",duration:3});
 assert.deepEqual(reset,{duration:3,remaining:3,running:false});
 assert.deepEqual(timerTransition(reset,{type:"restart"}),{duration:3,remaining:3,running:true});
 const disabled=initialTimerState(0);
 assert.equal(timerTransition(disabled,{type:"restart"}),disabled);
 assert.equal(timerTransition(disabled,{type:"toggle"}),disabled);
});
test("suspension pauses once, ignores queued ticks and never restarts automatically",()=>{
 const running=timerTransition(timerTransition(initialTimerState(5),{type:"restart"}),{type:"tick"});
 const paused=timerTransition(running,{type:"pause"});
 assert.deepEqual(paused,{duration:5,remaining:4,running:false});
 assert.equal(timerTransition(paused,{type:"pause"}),paused);
 assert.equal(timerTransition(paused,{type:"tick"}),paused);
 assert.equal(timerActionLabel(paused),"Resume");
 assert.deepEqual(timerTransition(paused,{type:"toggle"}),running);
});
