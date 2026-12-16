// Development-only generator. No network, member data, or runtime dependency.
import {spawnSync} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {preparePhraseAudio} from "../src/services/boardAudio.js";
const phrases={"yes":"Yes","no":"No","stop":"Stop","all-done":"All done","help":"I need help","more-time":"I need more time","break":"I need a break","understand":"I do not understand","show-me":"Please show me","drink":"I want a drink","bathroom":"I need the bathroom"};
const output=resolve(process.argv[2]||join(tmpdir(),"accessflow-offline-aac-prototype"));
if(output===resolve(".")||output.startsWith(resolve("public")+"/")||output===resolve("public")||output.startsWith(resolve("src")+"/")||output===resolve("src"))throw Error("Use a prototype directory outside runtime sources.");
const version=spawnSync("espeak",["--version"],{encoding:"utf8"});
if(version.status!==0)throw Error("Install eSpeak separately before generating; this script installs nothing.");
mkdirSync(output,{recursive:true});
const clips=[];
for(const [id,phrase] of Object.entries(phrases)){
 const file=join(output,id+".wav");
 const run=spawnSync("espeak",["-v","en-us","-s","135","-a","90","-w",file,phrase],{encoding:"utf8"});
 if(run.status!==0)throw Error("Generation failed for "+id);
 const clip=preparePhraseAudio(new Uint8Array(readFileSync(file)),phrase);
 const bytes=Buffer.from(clip.dataUrl.split(",")[1],"base64");
 writeFileSync(file,bytes);
 const durationSeconds=(bytes.length-44)/bytes.readUInt32LE(28);
 let peak=0;for(let offset=44;offset<bytes.length;offset+=2)peak=Math.max(peak,Math.abs(bytes.readInt16LE(offset)));
 if(peak<100)throw Error("Silent prototype "+id);
 clips.push({id,phrase,file:id+".wav",durationSeconds,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex")});
}
writeFileSync(join(output,"manifest.json"),JSON.stringify({status:"prototype only; release and human intelligibility review required",engine:version.stdout.trim(),voice:"built-in en-us (no MBROLA)",speedWpm:135,amplitude:90,clips},null,2)+"\n");
console.log("Generated",clips.length,"prototype-only WAVs in",output);
