/** Informational synthetic CPU benchmark, not a React or participant benchmark.
 * Compare repeated projection with identity/date caching on an unchanged input.
 * Only result equality is asserted; timing is never a CI gate.
 */
import {performance} from "node:perf_hooks";
import assert from "node:assert/strict";
import {projectProfile} from "../src/utils/profileProjection.js";
const date="2026-12-14",iterations=10000;
const profile={id:"fictional",activities:[{id:"a"}],choiceBoardItems:Array.from({length:100},(_,i)=>({id:"choice-"+i,label:"Choice "+i,isFavorite:i%5===0}))};
function direct(p,d){return projectProfile(p,d);}
function makeCached(){
 let prev,prevDate,value;
 return (p,d)=>{
  if(p!==prev||d!==prevDate){value=projectProfile(p,d);prev=p;prevDate=d;}
  return value;
 };
}
function run(fn,count){
 let checksum=0;
 const start=performance.now();
 for(let i=0;i<count;i++)checksum+=fn(profile,date).choiceBoardItems.length;
 return {ms:performance.now()-start,checksum};
}
const cached=makeCached();
assert.deepEqual(cached(profile,date),direct(profile,date));
const changed={...profile,choiceBoardItems:[]};
assert.deepEqual(cached(changed,date),direct(changed,date));
run(direct,1000);run(cached,1000);
const directSamples=[],cachedSamples=[];
for(let i=0;i<5;i++){
 const a=run(direct,iterations),b=run(cached,iterations);
 assert.equal(a.checksum,b.checksum);
 directSamples.push(a.ms);cachedSamples.push(b.ms);
}
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
const repeatDirect=[],repeatCached=[];
for(let i=0;i<5;i++){
 const a=run(direct,iterations),b=run(cached,iterations);
 assert.equal(a.checksum,b.checksum);
 repeatDirect.push(a.ms);repeatCached.push(b.ms);
}
console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,iterations,samples:5,choices:100,directMedianMs:median(directSamples),cachedMedianMs:median(cachedSamples),directSamples,cachedSamples,repeatDirect,repeatCached,repeatDirectMedianMs:median(repeatDirect),repeatCachedMedianMs:median(repeatCached),scope:"synthetic unchanged-input projection only; not React or end-to-end latency"}));
