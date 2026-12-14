/** Optional social scripts for communication practice. A selected script is not evidence of social competence or consent. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {useState} from "react";
import {socialPracticeScenario,socialPracticeFeedback} from "../../../utils/communityParticipation.js";

/**
 * StudentSocialScriptsPanel
 *
 * Student-facing social scripts board.
 */
/** Separate real communication from optional, local fictional rehearsal. */
export default function StudentSocialScriptsPanel({ aacExpansionSettings, onSupportRequest }) {
  const items = aacExpansionSettings?.socialScripts ?? [];
  const [scenarioId,setScenarioId]=useState("");
  const [feedback,setFeedback]=useState("");
  const scenario=socialPracticeScenario(scenarioId);

  /** Send a real message only through this explicit communication action. */
  function recordItem(item) {
    onSupportRequest?.({
      type: "aac-social-script",
      label: `Social script: ${item.label}`,
      activityId: null,
      activityLabel: null,
    });
  }

  return (
    <section className="student-communication-panel aac-expansion-panel" aria-labelledby="social-scripts-heading">
      <div>
        <p className="eyebrow">Social scripts</p>
        <h3 id="social-scripts-heading">Talk with people</h3>
      </div>

      <div className="support-choice-grid aac-grid">
        {/* Render the individualized real-message vocabulary in saved order. */}
        {items.map((item) => (
          <button key={item.id} type="button" className="support-choice-button aac-choice-button" aria-label={item.label} onClick={() => recordItem(item)}>
            <IconSymbol item={item} />
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>
      <details className="student-tool-group compact-details af-social-practice">
        <summary>Practice a conversation (optional)</summary>
        <p className="field-help">These are fictional examples, not real messages. Practice is not recorded or scored.</p>
        <label>Choose a situation <select value={scenarioId} onChange={e=>{setScenarioId(e.target.value);setFeedback("");}}>
          <option value="">Choose if you want</option><option value="space">Personal space</option><option value="join">Joining a group</option><option value="understand">Understanding someone</option>
        </select></label>
        {scenario?<div>
          <p>{scenario.prompt}</p>
          <div className="row-actions" role="group" aria-label="Practice responses">
            {/* Every response is a valid expression of a preference, not a graded answer. */}
            {scenario.responses.map(response=><button type="button" className="secondary-button" key={response.id} onClick={()=>setFeedback(socialPracticeFeedback(scenario.id,response.id)??"")}>{response.label}</button>)}
          </div>
          {feedback?<p role="status">{feedback}</p>:null}
        </div>:null}
        <button type="button" className="secondary-button" onClick={()=>{setScenarioId("");setFeedback("");}}>Stop practice</button>
      </details>
    </section>
  );
}
