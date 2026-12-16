/** Picture-led support request choices. Native controls emit the explicitly selected message; navigation or visual preference never implies a request. */
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {MemberVisual} from "../MemberIllustration.jsx";
import {memberAccessPreferences} from "../../../utils/memberAccessPreferences.js";
const supportButtons = [
  { type: "help", label: "Help", phrase: "I need help", emoji: "🙋" },
  { type: "break", label: "Break", phrase: "I need a break", emoji: "🧘" },
  { type: "confused", label: "Confused", phrase: "I don't understand", emoji: "❓" },
  { type: "too-hard", label: "Too hard", phrase: "This is too hard", emoji: "🧱" },
  { type: "too-loud", label: "Too loud", phrase: "It is too loud", emoji: "🔇" },
  { type: "upset", label: "Upset", phrase: "I feel upset", emoji: "💙" },
];

export default function StudentSupportPanel({ currentActivity, onSupportRequest, displaySettings }) {
  return (
    <section className="panel support-panel" aria-labelledby="support-heading">
      <div className="focus-header">
        <h2 id="support-heading">What do you need?</h2>
        <p>{memberAccessPreferences(displaySettings).easyReadCommunication?"Choose what you need.":"Choose a message to share with staff."}</p>
      </div>

      <div className="support-button-grid">
        {supportButtons.map((item) => (
          <button
            key={item.type}
            type="button"
            className="support-button"
            aria-label={item.phrase}
            onClick={() =>
              onSupportRequest({
                type: item.type,
                label: item.phrase,
                activityId: currentActivity?.id ?? null,
                activityLabel: currentActivity?.label ?? null,
              })
            }
          >
            {shouldShowVisuals(displaySettings)?<MemberVisual visual={item.emoji}/>:null}
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}
