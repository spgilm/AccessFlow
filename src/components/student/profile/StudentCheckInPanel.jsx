/**
 * Student-facing daily check-in.
 */
import MemberIllustration,{MemberVisual} from "../MemberIllustration.jsx";
import {shouldShowVisuals} from "../../../data/displaySettings.js";
import {memberCheckInArt} from "../../../utils/sitewideArt.js";
export default function StudentCheckInPanel({ onRecordCheckIn,displaySettings }) {
  const visuals=shouldShowVisuals(displaySettings);
  const feelings = [
    ["Happy", "😀"],
    ["Sad", "😢"],
    ["Mad", "😡"],
    ["Worried", "😟"],
    ["Calm", "😌"],
  ];
  const energyLevels = ["Low", "Okay", "High"];
  const needs = ["Help", "Break", "Drink", "Bathroom", "Quiet"];

  function record(partial) {
    onRecordCheckIn(partial);
  }

  return (
    <section className="panel student-checkin-panel" aria-labelledby="student-checkin-heading">
      <div className="focus-header compact-focus-header">
        <p className="eyebrow">Check in</p>
        <h2 id="student-checkin-heading">How are you?</h2>
      </div>

      <div className="checkin-group" aria-label="Feelings">
        {feelings.map(([label, emoji]) => (
          <button key={label} type="button" onClick={() => record({ feeling: label })}>
            {visuals?<MemberVisual visual={emoji}/>:null}
            <strong>{label}</strong>
          </button>
        ))}
      </div>

      <div className="checkin-group compact-checkin-group" aria-label="Energy">
        {energyLevels.map((level) => (
          <button key={level} type="button" onClick={() => record({ energy: level })}>
            {visuals?<MemberIllustration name={memberCheckInArt(level)}/>:null}<strong>{level}</strong>
          </button>
        ))}
      </div>

      <div className="checkin-group compact-checkin-group" aria-label="Need">
        {needs.map((need) => (
          <button key={need} type="button" onClick={() => record({ need })}>
            {visuals?<MemberIllustration name={memberCheckInArt(need)}/>:null}<strong>{need}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}
