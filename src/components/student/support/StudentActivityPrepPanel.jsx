/** Individualized preparation for a chosen activity. Explicit support choices do not imply participation or completion. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {outingPreparationEvent} from "../../../utils/communityParticipation.js";

/**
 * StudentActivityPrepPanel
 *
 * Helps the student preview the current/next activity and request supports before starting.
 */
const prepChoices = [
  { id: "ready", label: "I’m ready", emoji: "✅", icon: "check" },
  { id: "help", label: "I need help", emoji: "🙋", icon: "help" },
  { id: "break-first", label: "Break first", emoji: "🧘", icon: "pause" },
  { id: "more-time", label: "More time", emoji: "🕒", icon: "clock" },
  { id: "show-first", label: "Show first step", emoji: "1️⃣", icon: "eye" },
  { id: "quiet", label: "Quiet first", emoji: "🤫", icon: "quiet" },
  { id: "where", label: "Where are we going?", emoji: "🧭", icon: "location" },
  { id: "who", label: "Who will be there?", emoji: "👥", icon: "help" },
  { id: "leave", label: "Can we plan a way to leave?", emoji: "🚪", icon: "arrow-right" },
  { id: "decline", label: "I do not want to go", emoji: "✋", icon: "stop" },
];

/** Preview the saved activity and individualized support tips; emit only explicit member preferences. */
export default function StudentActivityPrepPanel({ currentActivity, aboutMeProfile, onSupportRequest }) {
  if (!currentActivity) {
    return null;
  }

  const firstStep = currentActivity.steps?.[0]?.label ?? "Look at the activity card.";

  /** Request preparation or decline without altering the activity or checklist. */
  function recordChoice(choice) {
    const event=outingPreparationEvent(currentActivity,choice);
    if(event)onSupportRequest?.(event);
  }

  return (
    <section className="student-communication-panel activity-readiness-panel" aria-labelledby="activity-prep-heading">
      <div>
        <p className="eyebrow">Get ready</p>
        <h3 id="activity-prep-heading">Prepare for {currentActivity.label}</h3>
        <p className="field-help">First step: {firstStep}</p>
        <p className="field-help">You can ask about a trip or activity, request a change, or choose not to participate.</p>
      </div>

      <div className="readiness-tip-card">
        <strong>Things that help me:</strong>
        <p>{aboutMeProfile?.thingsThatHelp || "Use clear choices and give me time."}</p>
      </div>

      <div className="support-choice-grid">
        {/* Render preparation and boundary choices in their declared order. */}
        {prepChoices.map((choice) => (
          <button key={choice.id} type="button" className="support-choice-button" aria-label={choice.label} onClick={() => recordChoice(choice)}>
            <IconSymbol item={choice} />
            <strong>{choice.label}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}
