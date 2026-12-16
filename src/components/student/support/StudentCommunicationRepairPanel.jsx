/** Communication repair choices for misunderstood messages. Explicit selected phrases flow to the supplied support callback. */
import SupportChoiceGrid from "../../shared/SupportChoiceGrid.jsx";

import { repairMessages } from "../../../data/communicationRepairMessages.js";

export default function StudentCommunicationRepairPanel({ onSupportRequest }) {
  return (
    <section className="student-communication-panel communication-repair-panel" aria-labelledby="communication-repair-heading">
      <div>
        <p className="eyebrow">Repair</p>
        <h3 id="communication-repair-heading">Help me say it</h3>
        <p className="field-help">Use this when people do not understand the message.</p>
      </div>

      <SupportChoiceGrid items={repairMessages} eventType="communication-repair" labelPrefix="Communication repair" onSupportRequest={onSupportRequest} />
    </section>
  );
}
