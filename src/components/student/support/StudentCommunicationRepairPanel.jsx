/** Communication repair choices for misunderstood messages. Explicit selected phrases flow to the supplied support callback. */
import SupportChoiceGrid from "../../shared/SupportChoiceGrid.jsx";
import AdditionalPartnerPreferences from "../../shared/AdditionalPartnerPreferences.jsx";

import { repairMessages } from "../../../data/communicationRepairMessages.js";
import {accommodationChoices} from "../../../data/accommodationChoices.js";
import {memberAccessPreferences,partnerOptions} from "../../../utils/memberAccessPreferences.js";

export default function StudentCommunicationRepairPanel({ onSupportRequest,displaySettings,onAccessPreferenceChange }) {
  const {easyReadCommunication,communicationPartnerPreference}=memberAccessPreferences(displaySettings);
  return (
    <section className="student-communication-panel communication-repair-panel" aria-labelledby="communication-repair-heading">
      <div>
        <p className="eyebrow">Repair</p>
        <h3 id="communication-repair-heading">Help me say it</h3>
        <p className="field-help">{easyReadCommunication?"Not understood? Choose what helps.":"Use this when people do not understand the message."}</p>
      </div>

      <label className="checkbox-row">
        <input type="checkbox" checked={easyReadCommunication} onChange={event=>onAccessPreferenceChange?.("easyReadCommunication",event.target.checked)}/>
        <span>Use short instructions</span>
      </label>
      <label>
        How I like people to communicate
        <select value={communicationPartnerPreference} onChange={event=>onAccessPreferenceChange?.("communicationPartnerPreference",event.target.value)}>
          {partnerOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <AdditionalPartnerPreferences displaySettings={displaySettings} onChange={onAccessPreferenceChange}/>
      <p className="field-help">This is a saved preference. Choose a message below to make a request now.</p>
      <SupportChoiceGrid items={repairMessages} eventType="communication-repair" labelPrefix="Communication repair" onSupportRequest={onSupportRequest} />
      <div className="support-choice-group">
        <h4>Other things that help me</h4>
        <SupportChoiceGrid items={accommodationChoices} eventType="communication-repair" labelPrefix="Communication repair" onSupportRequest={onSupportRequest} />
      </div>
    </section>
  );
}
