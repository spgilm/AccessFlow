/** Bounded member-directed access preferences. These are presentation choices,
 * not consent, diagnoses, support observations, or historical record edits.
 */
import {validDwellDelay} from "./dwellSelection.js";
export const scanSpeedOptions=Object.freeze([
 {value:4000,label:"Extra slow"},{value:2200,label:"Slow"},{value:1500,label:"Medium"},{value:900,label:"Fast"}
].map(Object.freeze));
export const partnerOptions=Object.freeze([
 {value:"unset",label:"No preference set"},
 {value:"time",label:"Give me time to answer"},
 {value:"slow",label:"Speak more slowly"},
 {value:"write",label:"Write it down"},
 {value:"pictures",label:"Use pictures"}
].map(Object.freeze));
/** Read only validated options. Never replace an imported profile's raw data on read. */
export function memberAccessPreferences(settings){
 return {
  switchScanSpeed:scanSpeedOptions.some(x=>x.value===settings?.switchScanSpeed)?settings.switchScanSpeed:1500,
  switchManualOnly:settings?.switchManualOnly===true,
  easyReadCommunication:settings?.easyReadCommunication===true,
  communicationPartnerPreference:partnerOptions.some(x=>x.value===settings?.communicationPartnerPreference)?settings.communicationPartnerPreference:"unset"
 };
}
/** Apply one allowlisted, explicitly chosen preference to a stable profile ID.
 * Unrelated records and other member identities remain untouched.
 */
export function updateMemberAccessPreference(profiles,profileId,key,value){
 const valid=key==="switchDwellMs"?validDwellDelay(value):key==="switchScanSpeed"?scanSpeedOptions.some(x=>x.value===value):
  key==="communicationPartnerPreference"?partnerOptions.some(x=>x.value===value):
  (key==="switchManualOnly"||key==="easyReadCommunication")&&typeof value==="boolean";
 if(!valid||!profileId)return profiles;
 let changed=false;
 const next=profiles.map(profile=>{
  if(profile.id!==profileId||profile.displaySettings?.[key]===value)return profile;
  changed=true;
  return {...profile,displaySettings:{...profile.displaySettings,[key]:value}};
 });
 return changed?next:profiles;
}
