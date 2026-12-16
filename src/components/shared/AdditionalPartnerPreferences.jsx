/** Shared member/staff controls for multiple optional communication and sensory preferences.
 * The existing primary preference is retained for compatibility. Saving these choices
 * does not send a request, record consent or change environmental hardware.
 */
import {additionalPartnerOptions,additionalPartnerPreferences,combinedPartnerPreferences,toggleAdditionalPartnerPreference} from "../../utils/memberAccessPreferences.js";
export default function AdditionalPartnerPreferences({displaySettings,onChange}){
 const selected=additionalPartnerPreferences(displaySettings);
 const combined=combinedPartnerPreferences(displaySettings);
 return <fieldset className="support-choice-group af-partner-preferences">
   <legend>More things that help me</legend>
   <p className="field-help">Choose any that help. Your main preference stays the same.</p>
   {additionalPartnerOptions.map(option=><label key={option.value} className="checkbox-row">
    <input type="checkbox" checked={selected.includes(option.value)} onChange={event=>onChange?.("additionalPartnerPreferences",toggleAdditionalPartnerPreference(displaySettings,option.value,event.target.checked))}/>
    <span>{option.label}</span>
   </label>)}
   <p className="field-help">Saved preferences: {combined.length?combined.map(value=>additionalPartnerOptions.find(option=>option.value===value)?.label).join("; "):"None selected"}</p>
 </fieldset>;
}
