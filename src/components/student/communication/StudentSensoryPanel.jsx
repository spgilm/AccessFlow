/** Member-selected sensory supports and regulation requests. Preserve the member's ability to decline or ask for different support. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {voluntarySupportEvent} from "../../../utils/voluntarySupport.js";

/**
 * StudentSensoryPanel
 *
 * Student/client-facing sensory need requests.
 */
export default function StudentSensoryPanel({ communicationSupportSettings, onSupportRequest }) {
  const requests = communicationSupportSettings?.sensoryRequests ?? [];

  /** Emit the selected configured sensory request without inferring a need. */
  function requestSupport(item) {
    onSupportRequest?.({
      type: "sensory-request",
      label: `Sensory request: ${item.label}`,
      activityId: null,
      activityLabel: null,
    });
  }

  return (
    <section className="student-communication-panel sensory-panel" aria-labelledby="sensory-heading">
      <div>
        <p className="eyebrow">Sensory</p>
        <h3 id="sensory-heading">What do you need?</h3>
      </div>

      <p className="field-help">Choose a support if you want one. You can ask for a break without choosing a sensory item.</p>
      <div className="support-choice-grid">
        {/* Preserve the member's configured choices in their existing order. */}
        {requests.map((item) => (
          <button
            key={item.id}
            type="button"
            className="support-choice-button"
            aria-label={item.label}
            onClick={() => requestSupport(item)}
          >
            <IconSymbol item={item} />
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>
      <button type="button" className="secondary-button" onClick={()=>onSupportRequest?.(voluntarySupportEvent("break"))}>I need a break</button>
    </section>
  );
}
