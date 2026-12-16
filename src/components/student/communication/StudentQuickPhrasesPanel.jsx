/** Individualized AAC quick phrases. Native controls communicate explicit selections through the supplied support callback. */
import SupportChoiceGrid from "../../shared/SupportChoiceGrid.jsx";

export default function StudentQuickPhrasesPanel({ aacExpansionSettings, onSupportRequest }) {
  const items = aacExpansionSettings?.quickPhrases ?? [];

  return (
    <section className="student-communication-panel aac-expansion-panel" aria-labelledby="quick-phrases-heading">
      <div>
        <p className="eyebrow">Quick phrases</p>
        <h3 id="quick-phrases-heading">Say it fast</h3>
      </div>

      <SupportChoiceGrid items={items} eventType="aac-quick-phrase" labelPrefix="Quick phrase" onSupportRequest={onSupportRequest} className="support-choice-grid aac-grid" buttonClassName="support-choice-button aac-choice-button" />
    </section>
  );
}
