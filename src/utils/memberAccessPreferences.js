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

/** Additional communication and sensory accommodations; primary legacy preference remains independent. */
export const additionalPartnerOptions=Object.freeze([
 ...partnerOptions.filter(option=>option.value!=="unset"),
 {value:"one-step",label:"One thing at a time"},
 {value:"quiet",label:"Less noise"},
 {value:"light",label:"Less light"},
 {value:"space",label:"More space"}
].map(Object.freeze));
/** Canonical, unique known additional preferences; no mutation of imported values. */
export function additionalPartnerPreferences(settings){
 const raw=settings?.additionalPartnerPreferences;
 if(!Array.isArray(raw))return [];
 return additionalPartnerOptions.filter(option=>raw.includes(option.value)).map(option=>option.value);
}
/** A preference remains active if selected as primary or additional. */
export function combinedPartnerPreferences(settings){
 const primary=memberAccessPreferences(settings).communicationPartnerPreference;
 return [...new Set([...(primary==="unset"?[]:[primary]),...additionalPartnerPreferences(settings)])];
}
/** Toggle exactly one known preference, preserving all other selected choices. */
export function toggleAdditionalPartnerPreference(settings,value,checked){
 const current=additionalPartnerPreferences(settings);
 if(!additionalPartnerOptions.some(option=>option.value===value)||typeof checked!=="boolean")return current;
 return additionalPartnerPreferences({additionalPartnerPreferences:checked?[...current,value]:current.filter(item=>item!==value)});
}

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
 const valid=key==="additionalPartnerPreferences"?Array.isArray(value)&&value.length<=additionalPartnerOptions.length&&new Set(value).size===value.length&&value.every(item=>additionalPartnerOptions.some(option=>option.value===item)):key==="switchDwellMs"?validDwellDelay(value):key==="switchScanSpeed"?scanSpeedOptions.some(x=>x.value===value):
  key==="communicationPartnerPreference"?partnerOptions.some(x=>x.value===value):
  (key==="switchManualOnly"||key==="easyReadCommunication")&&typeof value==="boolean";
 if(!valid||!profileId)return profiles;
 let changed=false;
 const next=profiles.map(profile=>{
  if(profile.id!==profileId||profile.displaySettings?.[key]===value)return profile;
  const nextValue=key==="additionalPartnerPreferences"?additionalPartnerPreferences({additionalPartnerPreferences:value}):value;
  const oldValue=profile.displaySettings?.[key];
  if(Array.isArray(nextValue)&&Array.isArray(oldValue)&&nextValue.length===oldValue.length&&nextValue.every((item,index)=>item===oldValue[index]))return profile;
  changed=true;
  return {...profile,displaySettings:{...profile.displaySettings,[key]:nextValue}};
 });
 return changed?next:profiles;
}
