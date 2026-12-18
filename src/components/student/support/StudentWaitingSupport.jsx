/** Optional waiting support and coping choices. Local timing and member requests are separate from clinical documentation. */
import SupportChoiceGrid from "../../shared/SupportChoiceGrid.jsx";
import TimerButton from "../../shared/TimerButton.jsx";
import {memberAccessPreferences} from "../../../utils/memberAccessPreferences.js";

export default function StudentWaitingSupport({ communicationSupportSettings, onSupportRequest,displaySettings,suspended=false }) {
  const waiting = communicationSupportSettings?.waitingSupport ?? {};
  const reasons = waiting.reasons ?? [];
  const whileWaiting = waiting.whileWaiting ?? [];

  return (
    <section className="student-communication-panel waiting-support-panel" aria-labelledby="waiting-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Waiting</p>
          <h3 id="waiting-heading">I am waiting</h3>
        </div>
        <TimerButton suspended={suspended} minutes={waiting.timerMinutes ?? 2} label="Wait timer" />
      </div>

      <div className="support-choice-group">
        <h4>Why?</h4>
        <SupportChoiceGrid items={reasons} eventType="waiting-support" labelPrefix="Waiting reason" onSupportRequest={onSupportRequest} explicitLabel={false} />
      </div>

      <div className="support-choice-group">
        <h4>{memberAccessPreferences(displaySettings).easyReadCommunication?"What can I do?":"While I wait, I can..."}</h4>
        <SupportChoiceGrid items={whileWaiting} eventType="waiting-support" labelPrefix="Waiting activity" onSupportRequest={onSupportRequest} explicitLabel={false} />
      </div>
    </section>
  );
}
