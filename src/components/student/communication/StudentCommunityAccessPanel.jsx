/** Member-selected community access cues and requests. Choice callbacks convey the selected support; they do not establish participation or location. */
import IconSymbol from "../../shared/IconSymbol.jsx";
import {useState} from "react";
import {communityParticipationChoices,communityParticipationEvent,selectedCommunityActivity} from "../../../utils/communityParticipation.js";

/**
 * StudentCommunityAccessPanel
 *
 * Student-facing community access / safety communication cards.
 */
/** Display individualized public-setting communication and saved preparation steps. */
export default function StudentCommunityAccessPanel({ lifeSkillsSettings, activities=[], aboutMeProfile, onSupportRequest }) {
  const [activityId,setActivityId]=useState("");
  const activity=selectedCommunityActivity(activities,activityId);
  const choices=communityParticipationChoices();
  const cards = lifeSkillsSettings?.communityCards ?? [];
  const safetySteps = lifeSkillsSettings?.communitySafetySteps ?? [];

  /** Emit only an explicitly selected community message; never track location. */
  function recordCard(item) {
    onSupportRequest?.({
      type: "community-access",
      label: `Community access: ${item.label}`,
      activityId: activity?.id??null,
      activityLabel: activity?.label??null,
    });
  }

  return (
    <section className="student-communication-panel life-skills-panel community-access-panel" aria-labelledby="community-access-heading">
      <div>
        <p className="eyebrow">Community</p>
        <h3 id="community-access-heading">Help in the community</h3>
        <p className="field-help">{lifeSkillsSettings?.communityCardMessage}</p>
      </div>

      <div className="support-choice-group af-community-participation" role="group" aria-label="Community participation preferences">
        <h4>Plan, choose and reflect</h4>
        <label>Related activity (optional) <select value={activity?.id??""} onChange={e=>setActivityId(e.target.value)}>
          <option value="">No related activity</option>
          {/* Offer current schedule entries in saved order, without creating attendance records. */}
          {activities.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        {activity?<p className="field-help">First step: {activity.steps?.[0]?.label??"Review the activity together."}</p>:null}
        {aboutMeProfile?.thingsThatHelp?<p className="field-help">Things that help me: {aboutMeProfile.thingsThatHelp}</p>:null}
        <p className="field-help">These are preferences, not attendance or consent. You can choose not to take part.</p>
        <div className="support-choice-grid">
          {/* Each explicit choice is independent; none changes checklist state. */}
          {choices.map(item=><button key={item.id} type="button" className="support-choice-button" onClick={()=>onSupportRequest?.(communityParticipationEvent(item.id,activity))}><IconSymbol item={item}/><strong>{item.label}</strong></button>)}
        </div>
      </div>
      <div className="support-choice-grid">
        {/* Preserve the member’s configured card order and identities. */}
        {cards.map((item) => (
          <button key={item.id} type="button" className="support-choice-button" onClick={() => recordCard(item)}>
            <IconSymbol item={item} />
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>

      {safetySteps.length > 0 ? (
        <details className="student-tool-group compact-details">
          <summary>
            <span>
              <strong>Safety steps</strong>
              <small>What to remember outside the classroom/home</small>
            </span>
          </summary>
          <ol className="safety-step-list">
            {/* Preserve individualized safety-step order. */}
            {safetySteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </details>
      ) : null}
    </section>
  );
}
