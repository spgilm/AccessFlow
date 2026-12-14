/**
 * Source file for AccessFlow. Provides part of the app's student, staff, data, service, or utility layer.
 *
 * Comment added in v15 to make the prototype easier to study and modify.
 */
import { shouldShowVisuals } from "../../../data/displaySettings.js";
import EmojiPickerButton from "../../shared/EmojiPickerButton.jsx";
import StudentInlineSteps from "./StudentInlineSteps.jsx";
import MemberScene from "../MemberScene.jsx";

export default function StudentActivityDetail({
  activity,
  displaySettings,
  onClose,
  onToggleStep,
  onToggleActivityComplete,
  onUpdateActivityVisual,
  onUpdateStepVisual,
  onUpdateStepPrompt,
  onSupportRequest,
}) {
  if (!activity) {
    return (
      <section className="panel detail-panel empty-detail" aria-label="Activity details">
        <p>Select an activity to see smaller steps.</p>
      </section>
    );
  }

  return (
    <section className="panel detail-panel" aria-labelledby="detail-heading">
      <div className="detail-header">
        <div className="detail-title-group">
          {shouldShowVisuals(displaySettings) ? <EmojiPickerButton
            visual={activity.visual ?? activity.emoji}
            displayVisual={activity.completed ? "✅" : undefined}
            label={activity.label}
            className="detail-visual-picker"
            onChange={(visual) => onUpdateActivityVisual?.(activity.id, visual)}
          /> : null}
          <div>
            <p className="eyebrow">Task breakdown</p>
            <h2 id="detail-heading">{activity.label}</h2>
          </div>
        </div>

        <button className="icon-button" type="button" onClick={onClose} aria-label="Close task details">
          ×
        </button>
      </div>

      {shouldShowVisuals(displaySettings)?<div className="af-detail-picture"><MemberScene label={activity.label} visual={activity.visual??activity.emoji}/></div>:null}
      <p className="detail-summary">{activity.summary}</p>

      <StudentInlineSteps activity={activity} displaySettings={displaySettings}
        onToggleStep={onToggleStep} onUpdateStepVisual={onUpdateStepVisual} onUpdateStepPrompt={onUpdateStepPrompt} onSupportRequest={onSupportRequest}
        showPromptControls={displaySettings?.showPromptControls!==false}
        showStepNumbers={displaySettings?.showStepNumbers!==false}
        showTimers={displaySettings?.showTimers!==false}
        showHelp={false}
      />

      <button
        className="primary-wide-button"
        type="button"
        onClick={() => onToggleActivityComplete(activity.id)}
      >
        {activity.completed ? "Mark activity not complete" : "Mark whole activity done"}
      </button>
    </section>
  );
}
