/** Member-selected sensory supports and regulation requests. Preserve the member's ability to decline or ask for different support. */
import SupportChoiceGrid from "../../shared/SupportChoiceGrid.jsx";
import {memberAccessPreferences} from "../../../utils/memberAccessPreferences.js";
import {voluntarySupportEvent} from "../../../utils/voluntarySupport.js";

export default function StudentSensoryPanel({ communicationSupportSettings, onSupportRequest,displaySettings }) {
  const requests = communicationSupportSettings?.sensoryRequests ?? [];

  return (
    <section className="student-communication-panel sensory-panel" aria-labelledby="sensory-heading">
      <div>
        <p className="eyebrow">Sensory</p>
        <h3 id="sensory-heading">What do you need?</h3>
      </div>

      <p className="field-help">{memberAccessPreferences(displaySettings).easyReadCommunication?"Choose what helps. You can take a break.":"Choose a support if you want one. You can ask for a break without choosing a sensory item."}</p>
      <SupportChoiceGrid items={requests} eventType="sensory-request" labelPrefix="Sensory request" onSupportRequest={onSupportRequest} />
      <button type="button" className="secondary-button" onClick={()=>onSupportRequest?.(voluntarySupportEvent("break"))}>I need a break</button>
    </section>
  );
}
