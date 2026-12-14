import test from "node:test";
import assert from "node:assert/strict";
import {getSpeechRecognitionConstructor} from "../src/utils/speechRecognition.js";
test("recognition resolution prefers standard constructor then prefixed fallback",()=>{
 function Standard(){} function Prefixed(){}
 assert.equal(getSpeechRecognitionConstructor({SpeechRecognition:Standard,webkitSpeechRecognition:Prefixed}),Standard);
 assert.equal(getSpeechRecognitionConstructor({webkitSpeechRecognition:Prefixed}),Prefixed);
 assert.equal(getSpeechRecognitionConstructor({}),null);
 assert.equal(getSpeechRecognitionConstructor(null),null);
});
