/** Optional message rehearsal using the member's existing AAC vocabulary. */
import { useReducer, useState } from "react";
import IconSymbol from "../../shared/IconSymbol.jsx";
import { shouldShowVisuals } from "../../../data/displaySettings.js";
import { initialMessageDraft, MESSAGE_LIMIT, messageDraftAction, rehearsalVocabulary } from "../../../utils/messageRehearsal.js";

export default function MemberMessageRehearsal({ aacExpansionSettings, displaySettings }) {
  const [draft, dispatch] = useReducer(messageDraftAction, undefined, initialMessageDraft);
  const [group, setGroup] = useState("words");
  const [page, setPage] = useState(0);
  const vocabulary = rehearsalVocabulary(aacExpansionSettings, displaySettings?.showQuickPhrasesPanel !== false);
  const visibleGroup = group === "phrases" && vocabulary.some(item => item.group === group) ? group : "words";
  const choices = vocabulary.filter(item => item.group === visibleGroup);
  const reduced = displaySettings?.reducedChoiceMode === true;
  const pageCount = Math.max(1, Math.ceil(choices.length / 2));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = reduced ? choices.slice(currentPage * 2, currentPage * 2 + 2) : choices;
  const visuals = shouldShowVisuals(displaySettings);
  const message = draft.parts.join(" ");

  function changeGroup(next) {
    setGroup(next);
    setPage(0);
  }

  function stopPractice() {
    dispatch({ type: "clear" });
    changeGroup("words");
  }

  return (
    <details className="student-tool-group compact-details af-message-rehearsal"
      onToggle={event => { if (!event.currentTarget.open) stopPractice(); }}>
      <summary>Practice a message</summary>
      <p className="field-help">Choose words. Show your message when ready. Nothing is recorded or sent.</p>
      <div className="aac-message-display" aria-live="polite">
        {draft.showing ? <h3>{message}</h3> : <p>{message || "Choose words"}</p>}
      </div>

      {!draft.showing && (
        <>
          <div className="row-actions" role="group" aria-label="Practice vocabulary">
            <button type="button" className="secondary-button" aria-pressed={visibleGroup === "words"}
              onClick={() => changeGroup("words")}>Words</button>
            {vocabulary.some(item => item.group === "phrases") && (
              <button type="button" className="secondary-button" aria-pressed={visibleGroup === "phrases"}
                onClick={() => changeGroup("phrases")}>Phrases</button>
            )}
          </div>
          <div className="support-choice-grid aac-grid" aria-label="Practice words">
            {visible.map(item => (
              <button type="button" key={item.key} className="support-choice-button aac-choice-button"
                disabled={draft.parts.length >= MESSAGE_LIMIT}
                onClick={() => dispatch({ type: "add", key: item.key, vocabulary })}>
                {visuals && <IconSymbol item={item} />}
                <strong>{item.label}</strong>
              </button>
            ))}
          </div>
          {reduced && pageCount > 1 && (
            <button type="button" className="secondary-button" onClick={() => setPage((currentPage + 1) % pageCount)}>More practice words</button>
          )}
          <p className="field-help">{draft.parts.length} of {MESSAGE_LIMIT} parts</p>
        </>
      )}

      <div className="row-actions">
        {draft.showing ? (
          <button type="button" className="secondary-button" onClick={() => dispatch({ type: "edit" })}>Edit message</button>
        ) : (
          <>
            <button type="button" className="secondary-button" disabled={!message}
              onClick={() => dispatch({ type: "show" })}>Show message</button>
            <button type="button" className="secondary-button" disabled={!message}
              onClick={() => dispatch({ type: "undo" })}>Undo practice word</button>
          </>
        )}
        <button type="button" className="secondary-button" disabled={!message}
          onClick={() => dispatch({ type: "clear" })}>Clear practice message</button>
        <button type="button" className="secondary-button" onClick={stopPractice}>Stop message practice</button>
      </div>
    </details>
  );
}
