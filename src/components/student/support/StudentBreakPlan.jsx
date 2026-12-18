/** Optional break-plan presentation and timer. Member-selected support requests are separate from activity completion. */
import { useState } from "react";
import {MemberVisual} from "../MemberIllustration.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import TimerButton from "../../shared/TimerButton.jsx";

/**
 * StudentBreakPlan turns "I need a break" into a structured regulation routine.
 *
 * The plan starts collapsed so Student Mode remains visually calm. Opening the plan
 * reveals break type choices, duration choices, a Start Break event logger, and a timer.
 */
const breakTypes = [
  { id: "quiet", label: "Quiet", emoji: "🤫" },
  { id: "walk", label: "Walk", emoji: "🚶" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "breathing", label: "Breathing", emoji: "🌬️" },
  { id: "water", label: "Water", emoji: "💧" },
  { id: "sensory", label: "Sensory item", emoji: "🧸" },
];

const durations = [2, 5, 10];

export default function StudentBreakPlan({ currentActivity, onSupportRequest, suspended=false,displaySettings }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedBreak, setSelectedBreak] = useState(breakTypes[0]);
  const [selectedMinutes, setSelectedMinutes] = useState(5);
  const [timerStartSignal, setTimerStartSignal] = useState(0);
  const [activeBreakMessage, setActiveBreakMessage] = useState("");

  /** Start a member-selected break timer and emit a request, not proof of readiness. */
  function startBreak() {
    if(suspended)return;
    onSupportRequest({
      type: "break-plan",
      label: `${selectedBreak.label} break for ${selectedMinutes} minutes`,
      activityId: currentActivity?.id ?? null,
      activityLabel: currentActivity?.label ?? null,
    });

    setTimerStartSignal((current) => current + 1);
    setActiveBreakMessage(`${selectedBreak.label} break started for ${selectedMinutes} minutes.`);
  }

  return (
    <section className="panel break-plan-panel" aria-labelledby="break-plan-heading">
      <button
        type="button"
        className="break-plan-toggle"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
      >
        {shouldShowVisuals(displaySettings)?<MemberVisual visual="🧘" className="af-break-cue"/>:null}
        <span>
          <strong id="break-plan-heading">Break plan</strong>
          <small>{isOpen ? "Close break choices" : "Open break choices"}</small>
        </span>
      </button>

      {isOpen ? (
        <div className="break-plan-body">
          <div className="break-choice-grid">
            {/* Render the available break types in declared order. */}
            {breakTypes.map((breakType) => (
              <button
                key={breakType.id}
                type="button"
                className={selectedBreak.id === breakType.id ? "is-selected" : ""}
                onClick={() => setSelectedBreak(breakType)}
                aria-pressed={selectedBreak.id === breakType.id}
              >
                {shouldShowVisuals(displaySettings)?<MemberVisual visual={breakType.emoji} className="af-break-cue"/>:null}
                <strong>{breakType.label}</strong>
              </button>
            ))}
          </div>

          <div className="duration-grid" role="group" aria-label="Break duration">
            {/* Render optional duration choices; the timer never determines readiness. */}
            {durations.map((minutes) => (
              <button
                key={minutes}
                type="button"
                className={selectedMinutes === minutes ? "is-selected" : ""}
                onClick={() => setSelectedMinutes(minutes)}
                aria-pressed={selectedMinutes === minutes}
              >
                {minutes} min
              </button>
            ))}
          </div>

          <button type="button" className="primary-wide-button" onClick={startBreak}>
            Start break
          </button>

          {activeBreakMessage ? (
            <p className="copy-status" role="status">
              {activeBreakMessage}
            </p>
          ) : null}

          <TimerButton
            suspended={suspended}
            minutes={selectedMinutes}
            label={`${selectedBreak.label} break`}
            startSignal={timerStartSignal}
          />

          <p className="field-help">The timer is a guide. You can ask for more time or help if you are not ready.</p>
        </div>
      ) : null}
    </section>
  );
}
