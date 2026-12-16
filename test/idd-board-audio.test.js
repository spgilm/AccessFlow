import test from "node:test";
import assert from "node:assert/strict";
import {preparePhraseAudio,approvedPhraseAudio,matchingPhraseAudio} from "../src/services/boardAudio.js";
import {createDiagnosticTone} from "../src/utils/readAloudHelpers.js";
import {normalizeImportedProfile} from "../src/utils/importHelpers.js";
import {buildNormalizedWorkspaceExport} from "../src/utils/normalizedExport.js";

const tone=createDiagnosticTone();
const bytes=Uint8Array.from(Buffer.from(tone.split(",")[1],"base64"));
const phrase="I need help";
const clip=preparePhraseAudio(bytes,phrase);
const item={id:"help",label:"Help",phraseText:phrase,recordedAudio:clip};
test("approved offline recording matches only a complete message and current phrase",()=>{
 assert.equal(clip.dataUrl,tone);
 assert.equal(approvedPhraseAudio(item),clip);
 assert.equal(matchingPhraseAudio([item]," I NEED  HELP "),clip);
 assert.equal(matchingPhraseAudio([item],"I need more help"),null);
 assert.equal(matchingPhraseAudio([item,item],phrase),null);
 assert.equal(approvedPhraseAudio({...item,phraseText:"No"}),null);
 assert.equal(approvedPhraseAudio({...item,recordedAudio:{...clip,dataUrl:"https://example.com/audio.wav"}}),null);
});
test("invalid or oversized audio is rejected and metadata is removed",()=>{
 const invalid=bytes.slice();invalid[20]=3;
 for(const bad of [bytes.slice(0,20),new Uint8Array(1000001),new Uint8Array(44),invalid])assert.throws(()=>preparePhraseAudio(bad,"Help"));
 const metadata=new Uint8Array(bytes.length+12);
 metadata.set(bytes.slice(0,36));metadata.set([74,85,78,75,4,0,0,0,1,2,3,4],36);metadata.set(bytes.slice(36),48);
 new DataView(metadata.buffer).setUint32(4,metadata.length-8,true);
 assert.equal(preparePhraseAudio(metadata,phrase).dataUrl,tone);
});
test("approved phrase recordings remain profile-scoped in normalization and export",()=>{
 const a=normalizeImportedProfile({id:"a",name:"A",choiceBoardItems:[item]});
 const b=normalizeImportedProfile({id:"b",name:"B",choiceBoardItems:[{id:"help",label:"Help",phraseText:phrase}]});
 assert.deepEqual(a.choiceBoardItems[0].recordedAudio,clip);
 assert.equal(matchingPhraseAudio(b.choiceBoardItems,phrase),null);
 const rows=buildNormalizedWorkspaceExport({profiles:[a,b]}).choiceBoardItems;
 assert.deepEqual(rows.find(r=>r.profileId==="a").recordedAudio,clip);
 assert.equal(rows.find(r=>r.profileId==="b").recordedAudio,undefined);
});

import {boardAudioUsage,boardAudioLimits,canSaveBoardAudio} from "../src/services/boardAudio.js";
test("recording budget counts replacement correctly and permits explicit removal",()=>{
 const rows=Array.from({length:20},(_,i)=>({...item,id:"id-"+i}));
 const candidate={id:"new",label:"Help",phraseText:phrase};
 assert.equal(boardAudioUsage(rows).clips,20);
 assert.equal(canSaveBoardAudio([...rows,candidate],"new",clip),false);
 assert.equal(canSaveBoardAudio(rows,"id-0",clip),true);
 assert.equal(canSaveBoardAudio(rows,"id-0",null),true);
 assert.equal(canSaveBoardAudio(rows,"absent",clip),false);
 assert.equal(canSaveBoardAudio([...rows,rows[0]],"id-0",clip),false);
});
test("encoded size budget fails closed without altering imported or malformed clips",()=>{
 const large={...item,id:"legacy",recordedAudio:{...clip,dataUrl:"x".repeat(boardAudioLimits.maxEncodedChars)}};
 const target={...item,id:"new",recordedAudio:null};
 const rows=Object.freeze([Object.freeze(large),Object.freeze(target)]);
 assert.equal(boardAudioUsage(rows).encodedChars,boardAudioLimits.maxEncodedChars);
 assert.equal(canSaveBoardAudio(rows,"new",clip),false);
 assert.equal(canSaveBoardAudio(rows,"legacy",null),true);
 assert.equal(canSaveBoardAudio(rows,"legacy",clip),true);
 assert.equal(canSaveBoardAudio(rows,"new",{...clip,phrase:"Different"}),false);
 assert.equal(rows[0].recordedAudio,large.recordedAudio);
});

import {useBoardActions} from "../src/hooks/useBoardActions.js";
test("profile audio mutation rejects mixed phrase and recording edits without changing vocabulary",()=>{
 let profile={id:"p",choiceBoardItems:[{id:"help",label:"Help",phraseText:phrase}]};
 const actions=useBoardActions({updateSelectedProfile:fn=>profile=fn(profile),clearPortableStatuses:()=>{},setAnnouncement:()=>{}});
 actions.handleUpdateBoardItem("help",{phraseText:"No",recordedAudio:clip});
 assert.equal(profile.choiceBoardItems[0].phraseText,phrase);
 assert.equal(profile.choiceBoardItems[0].recordedAudio,undefined);
 actions.handleUpdateBoardItem("help",{recordedAudio:clip});
 assert.equal(approvedPhraseAudio(profile.choiceBoardItems[0]),clip);
 actions.handleUpdateBoardItem("help",{phraseText:"No"});
 assert.equal(approvedPhraseAudio(profile.choiceBoardItems[0]),null);
 actions.handleUpdateBoardItem("help",{recordedAudio:null});
 assert.equal(profile.choiceBoardItems[0].recordedAudio,null);
});
