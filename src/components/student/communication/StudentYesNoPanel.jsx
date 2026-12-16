/** Direct affirmative, negative and uncertain communication choices. A button records only the selected message, not blanket consent. */
import SupportChoiceGrid from "../../shared/SupportChoiceGrid.jsx";

export default function StudentYesNoPanel({ selfAdvocacySupportSettings, onSupportRequest }) {
  const responses = selfAdvocacySupportSettings?.yesNoResponses ?? [];

  return (
    <section className="student-communication-panel self-advocacy-panel yes-no-panel" aria-labelledby="yes-no-heading">
      <div>
        <p className="eyebrow">Answer</p>
        <h3 id="yes-no-heading">Yes, no, or something else</h3>
      </div>

      <SupportChoiceGrid items={responses} eventType="yes-no-response" labelPrefix="Response" onSupportRequest={onSupportRequest} />
    </section>
  );
}
