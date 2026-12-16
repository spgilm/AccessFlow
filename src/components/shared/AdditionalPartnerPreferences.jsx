/** Shared accommodation checklist for Member Mode and staff profile settings. */
import {
  additionalPartnerOptions,
  additionalPartnerPreferences,
  combinedPartnerPreferences,
  toggleAdditionalPartnerPreference,
} from "../../utils/memberAccessPreferences.js";

export default function AdditionalPartnerPreferences({ displaySettings, onChange }) {
  const selected = additionalPartnerPreferences(displaySettings);
  const combined = combinedPartnerPreferences(displaySettings);
  const summary = combined.length
    ? combined.map(value => additionalPartnerOptions.find(option => option.value === value)?.label).join("; ")
    : "None selected";

  function handleChange(value, checked) {
    const next = toggleAdditionalPartnerPreference(displaySettings, value, checked);
    onChange?.("additionalPartnerPreferences", next);
  }

  return (
    <fieldset className="support-choice-group af-partner-preferences">
      <legend>More things that help me</legend>
      <p className="field-help">Choose any that help. Your main preference stays the same.</p>
      {additionalPartnerOptions.map(option => (
        <label key={option.value} className="checkbox-row">
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={event => handleChange(option.value, event.target.checked)}
          />
          <span>{option.label}</span>
        </label>
      ))}
      <p className="field-help">Saved preferences: {summary}</p>
    </fieldset>
  );
}
