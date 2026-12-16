/** Visual activity card with distinct selection, explicit completion and optional timer/visual controls. Parent owns schedule records; preserve configured imagery and accessible labels. */
import EmojiPickerButton from "./EmojiPickerButton.jsx";
import TimerButton from "./TimerButton.jsx";
import {plannedActivityTime} from "../../utils/activityHelpers.js";
import MemberScene from "../student/MemberScene.jsx";
import MemberIllustration from "../student/MemberIllustration.jsx";
import { shouldShowText, shouldShowVisuals } from "../../data/displaySettings.js";

export default function ActivityCard({
  activity,
  isSelected,
  onSelect,
  onToggleComplete,
  onUpdateVisual,
  displaySettings,
}) {
  const plannedTime=plannedActivityTime(activity.plannedStartTime);
  const showText = shouldShowText(displaySettings);
  const showVisuals = shouldShowVisuals(displaySettings);
  const statusText = activity.completed ? "Complete" : "Not complete";
  const actionText = isSelected ? "Hide smaller steps" : "Show smaller steps";

  return (
    <article
      className={`activity-card ${activity.completed ? "is-complete" : ""} ${
        isSelected ? "is-selected" : ""
      }`}
    >
      <div className="activity-card-main-row">
        {showVisuals ? (
          <EmojiPickerButton
            visual={activity.visual ?? activity.emoji}
            displayVisual={activity.completed ? "✅" : undefined}
            label={activity.label}
            className="activity-visual-picker"
            onChange={(visual) => onUpdateVisual?.(activity.id, visual)}
          />
        ) : null}

        <button
          className="activity-main-button"
          type="button"
          onClick={() => onSelect(activity.id)}
          aria-pressed={isSelected}
          aria-label={`${actionText} for ${activity.label}. ${plannedTime?`Planned time ${plannedTime}. `:""}Status: ${statusText}.`}
        >
          {showVisuals?<MemberScene label={activity.label} visual={activity.visual??activity.emoji} className="af-activity-picture"/>:null}
          {showText ? (
            <span className="activity-text">
              <span className="activity-label">{activity.label}</span>
              {plannedTime?<span className="af-planned-time"><time dateTime={plannedTime}>{plannedTime}</time></span>:null}
              <span className="activity-status">{isSelected ? "Steps open" : statusText}</span>
            </span>
          ) : (
            <><span className="activity-steps-symbol" aria-hidden="true">▤</span><span className="activity-text sr-only">
              <span className="activity-label">{activity.label}</span>
              <span className="activity-status">{isSelected ? "Steps open" : statusText}</span>
            </span></>
          )}
        </button>
      </div>

      <div className="activity-card-actions">
      {displaySettings?.showTimers !== false ? <TimerButton minutes={activity.timerMinutes} label={activity.label} /> : null}

      <button
        className="complete-button"
        type="button"
        onClick={() => onToggleComplete(activity.id)}
        aria-label={
          activity.completed
            ? `Mark ${activity.label} as not complete`
            : `Mark ${activity.label} as complete`
        }
      >
        {showVisuals?<MemberIllustration name={activity.completed?"undo":"yes"}/>:null}<span>{activity.completed ? "Undo" : "Done"}</span>
      </button>
      </div>
    </article>
  );
}
