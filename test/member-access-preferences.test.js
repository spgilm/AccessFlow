import test from "node:test";
import assert from "node:assert/strict";
import {memberAccessPreferences,updateMemberAccessPreference,additionalPartnerPreferences,combinedPartnerPreferences,toggleAdditionalPartnerPreference} from "../src/utils/memberAccessPreferences.js";
import {inspectBackupImport} from "../src/utils/importHelpers.js";
import {buildBackupPayload} from "../src/utils/exportHelpers.js";

test("member access preferences default and validate imported values without mutation",()=>{
 const invalid=Object.freeze({switchScanSpeed:123,switchManualOnly:"yes",easyReadCommunication:1,communicationPartnerPreference:"constructor"});
 assert.deepEqual(memberAccessPreferences(invalid),{switchScanSpeed:1500,switchManualOnly:false,easyReadCommunication:false,communicationPartnerPreference:"unset"});
 assert.equal(memberAccessPreferences({switchScanSpeed:4000}).switchScanSpeed,4000);
 assert.equal(invalid.switchScanSpeed,123);
});
test("explicit member preferences update only the targeted profile and preserve history",()=>{
 const history=Object.freeze([{id:"existing"}]),a=Object.freeze({id:"a",displaySettings:Object.freeze({reduceMotion:true}),supportEvents:history}),b=Object.freeze({id:"b"});
 const profiles=Object.freeze([a,b]);
 let next=updateMemberAccessPreference(profiles,"a","switchScanSpeed",4000);
 next=updateMemberAccessPreference(next,"a","switchManualOnly",true);
 next=updateMemberAccessPreference(next,"a","communicationPartnerPreference","pictures");
 next=updateMemberAccessPreference(next,"a","easyReadCommunication",true);
 assert.deepEqual(memberAccessPreferences(next[0].displaySettings),{switchScanSpeed:4000,switchManualOnly:true,easyReadCommunication:true,communicationPartnerPreference:"pictures"});
 assert.equal(next[0].supportEvents,history);assert.equal(next[0].displaySettings.reduceMotion,true);
 assert.equal(next[1],b);assert.equal(a.displaySettings.switchScanSpeed,undefined);
 for(const [id,key,value] of [["a","reduceMotion",false],["a","switchScanSpeed",17],["a","easyReadCommunication","yes"],["missing","switchScanSpeed",900]])assert.equal(updateMemberAccessPreference(next,id,key,value),next);
});
test("access preferences survive portable backup import",()=>{
 const profiles=[{id:"a",name:"Fictional A",displaySettings:{switchScanSpeed:4000,switchManualOnly:true,easyReadCommunication:true,communicationPartnerPreference:"write"}},{id:"b",name:"Fictional B"}];
 const data={profiles,templates:[],selectedProfileId:"a",documentationDate:"2026-12-16",scheduleDate:"2026-12-16",mode:"student",studentViewMode:"schedule"};
 const review=inspectBackupImport(JSON.parse(JSON.stringify(buildBackupPayload(data))).data);
 assert.equal(review.excluded,0);
 assert.deepEqual(memberAccessPreferences(review.imported.profiles[0].displaySettings),memberAccessPreferences(profiles[0].displaySettings));
 assert.equal(memberAccessPreferences(review.imported.profiles[1].displaySettings).switchScanSpeed,1500);
});

test("multiple partner preferences normalize without changing the primary or raw source",()=>{
 const settings=Object.freeze({communicationPartnerPreference:"pictures",additionalPartnerPreferences:Object.freeze(["quiet","time","quiet","unknown","pictures"])});
 assert.deepEqual(additionalPartnerPreferences(settings),["time","pictures","quiet"]);
 assert.deepEqual(combinedPartnerPreferences(settings),["pictures","time","quiet"]);
 assert.deepEqual(toggleAdditionalPartnerPreference(settings,"quiet",false),["time","pictures"]);
 assert.equal(settings.additionalPartnerPreferences.length,5);
});
test("multiple preferences validate explicit updates and isolate profile history",()=>{
 const history=Object.freeze([{id:"existing"}]),profiles=[{id:"a",supportEvents:history,displaySettings:{communicationPartnerPreference:"pictures"}},{id:"b"}],value=["quiet","time"];
 const next=updateMemberAccessPreference(profiles,"a","additionalPartnerPreferences",value);
 value.push("space");
 assert.deepEqual(additionalPartnerPreferences(next[0].displaySettings),["time","quiet"]);
 assert.equal(next[0].supportEvents,history);assert.equal(next[1],profiles[1]);
 assert.equal(updateMemberAccessPreference(next,"a","additionalPartnerPreferences",["unknown"]),next);
 assert.equal(updateMemberAccessPreference(next,"a","additionalPartnerPreferences",["time","time"]),next);
 assert.equal(updateMemberAccessPreference(next,"a","additionalPartnerPreferences",["quiet","time"]),next);
});
test("additional accommodations survive backup round trip independently of primary choice",()=>{
 const profiles=[{id:"a",name:"Fictional A",displaySettings:{communicationPartnerPreference:"pictures",additionalPartnerPreferences:["time","quiet"]}},{id:"b",name:"Fictional B"}];
 const data={profiles,templates:[],selectedProfileId:"a",documentationDate:"2026-12-16",scheduleDate:"2026-12-16",mode:"student",studentViewMode:"schedule"};
 const review=inspectBackupImport(JSON.parse(JSON.stringify(buildBackupPayload(data))).data);
 assert.equal(review.excluded,0);
 assert.deepEqual(combinedPartnerPreferences(review.imported.profiles[0].displaySettings),["pictures","time","quiet"]);
 assert.deepEqual(combinedPartnerPreferences(review.imported.profiles[1].displaySettings),[]);
});
