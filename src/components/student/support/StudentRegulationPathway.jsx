/** Individualized regulation pathway. Local selections offer support without inferring distress, forcing progression or recording consent. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {voluntarySupportEvent} from "../../../utils/voluntarySupport.js";

/**
 * StudentRegulationPathway
 *
 * Guided emotional-regulation path: feeling -> need -> ready check.
 */
import { useState } from "react";

export default function StudentRegulationPathway({ communicationSupportSettings, onSupportRequest }) {
  const [feeling, setFeeling] = useState(null);
  const [need, setNeed] = useState(null);

  const pathway = communicationSupportSettings?.regulationPathway ?? {};
  const feelings = pathway.feelings ?? [];
  const needs = pathway.needs ?? [];
  const readyOptions = pathway.readyOptions ?? [];

  /** Emit only the explicitly selected pathway step and the current local context. */
  function record(partial) {
    const nextFeeling = partial.feeling ?? feeling;
    const nextNeed = partial.need ?? need;
    const ready = partial.ready;

    const label = [
      "Regulation:",
      nextFeeling ? `feeling ${nextFeeling.label}` : "",
      nextNeed ? `needs ${nextNeed.label}` : "",
      ready ? `ready check ${ready.label}` : "",
    ]
      // Omit unset optional context; retain selected label order.
      .filter(Boolean)
      .join(" ");

    onSupportRequest?.({
      type: "regulation-pathway",
      label,
      activityId: null,
      activityLabel: null,
    });
  }

  /** Declining disclosure clears the local pathway; other voluntary actions need no prior selection. */
  function voluntary(action){
    if(action==="private"){setFeeling(null);setNeed(null);}
    onSupportRequest?.(voluntarySupportEvent(action));
  }

  return (
    <section className="student-communication-panel regulation-pathway-panel" aria-labelledby="regulation-pathway-heading">
      <div>
        <p className="eyebrow">Feelings</p>
        <h3 id="regulation-pathway-heading">Help me get ready</h3>
        <p className="field-help">You can choose any step, ask for more time, or keep your feelings private.</p>
      </div>

      <div className="support-builder-summary" aria-live="polite">
        <strong>Path:</strong>{" "}
        {[feeling?.label, need?.label].filter(Boolean).join(" → ") || "Choose how you feel"}
      </div>

      <div className="support-choice-group">
        <h4>I feel...</h4>
        <div className="support-choice-grid">
          {/* Render configured feelings in order; no selection is required. */}
          {feelings.map((item) => (
            <ChoiceButton
              key={item.id}
              item={item}
              selected={feeling?.id === item.id}
              onClick={() => {
                setFeeling(item);
                record({ feeling: item });
              }}
            />
          ))}
        </div>
      </div>

      <div className="support-choice-group">
        <h4>I need...</h4>
        <div className="support-choice-grid">
          {/* Needs remain available without selecting a feeling. */}
          {needs.map((item) => (
            <ChoiceButton
              key={item.id}
              item={item}
              selected={need?.id === item.id}
              onClick={() => {
                setNeed(item);
                record({ need: item });
              }}
            />
          ))}
        </div>
      </div>

      <div className="support-choice-group">
        <h4>Ready?</h4>
        <div className="support-choice-grid two-choice-grid">
          {/* Readiness is a member message, never a timer or task completion signal. */}
          {readyOptions.map((item) => (
            <ChoiceButton
              key={item.id}
              item={item}
              selected={false}
              onClick={() => record({ ready: item })}
            />
          ))}
        </div>
      </div>
      <div className="row-actions" role="group" aria-label="Optional regulation responses">
        <button type="button" className="secondary-button" onClick={()=>voluntary("private")}>Prefer not to share</button>
        <button type="button" className="secondary-button" onClick={()=>voluntary("time")}>I need more time</button>
        <button type="button" className="secondary-button" onClick={()=>voluntary("break")}>I need a break</button>
      </div>
    </section>
  );
}

/** Render a native accessible choice button; the callback owns explicit recording. */
function ChoiceButton({ item, selected, onClick }) {
  return (
    <button
      type="button"
      className={selected ? "support-choice-button is-selected" : "support-choice-button"}
      onClick={onClick}
      aria-pressed={selected}
    >
      <IconSymbol item={item} />
      <strong>{item.label}</strong>
    </button>
  );
}
