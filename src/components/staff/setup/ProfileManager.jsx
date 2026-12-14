/** Staff profile configuration editor. Owns an unsaved name field only; settings changes are explicit profile patches by ID. Display presets are conveniences, not assessments or limitations on member rights. */
import MemberDisplaySettings from "./MemberDisplaySettings.jsx";
import { useState } from "react";
import {deploymentMode} from "../../../utils/deploymentMode.js";
import { getIndependenceSettings } from "../../../data/independenceSettings.js";
import { getDisplaySettings, studentNavigationPresets } from "../../../data/displaySettings.js";
import { getVisualPreferenceLabel } from "../../../utils/visualPreferences.js";

/** Caller owns shared profiles and applies patches by ID. */
export default function ProfileManager({
  profiles,
  selectedProfile,
  selectedProfileId,
  onSelectProfile,
  onAddProfile,
  onUpdateProfile,
  onDeleteProfile,
}) {
  const [newProfileName, setNewProfileName] = useState("");
  const independenceSettings = getIndependenceSettings(selectedProfile);
  const displaySettings = getDisplaySettings(selectedProfile);

/** Trim unsaved input; empty names do not create a profile. */
  function handleAddProfile(event) {
    event.preventDefault();

    const trimmed = newProfileName.trim();
    if (!trimmed) {
      return;
    }

    onAddProfile(trimmed);
    setNewProfileName("");
  }

/** Preserve unrelated independence choices. */
  function updateIndependenceSetting(settingName, value) {
    if (!selectedProfile) {
      return;
    }

    onUpdateProfile(selectedProfile.id, {
      independenceSettings: {
        ...independenceSettings,
        [settingName]: value,
      },
    });
  }

/** Preserve unrelated access preferences. */
  function updateDisplaySetting(settingName, value) {
    if (!selectedProfile) {
      return;
    }

    onUpdateProfile(selectedProfile.id, {
      displaySettings: {
        ...displaySettings,
        [settingName]: value,
      },
    });
  }

/** Describe the configured layout, not ability. */
function getStudentPreviewSummary() {
  if (displaySettings.studentModeLayout === "boardOnly") {
    return "Student Mode will open as Talk only.";
  }

  if (displaySettings.studentModeLayout === "firstThenOnly") {
    return "Student Mode will show a First / Then view only.";
  }

  const preset = studentNavigationPresets.find(
    (item) => item.id === (displaySettings.studentNavigationPreset ?? "core")
  );

  if (preset) {
    const includesPlay = preset.tabs?.includes("games");
    return `Navigation preset: ${preset.label}.${includesPlay ? " Play is visible." : " Play is hidden in this preset."}`;
  }

  return "Student Mode will use the selected navigation and display settings.";
}

  return (
    <section className="panel profile-panel" aria-labelledby="profile-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Profiles</p>
          <h2 id="profile-heading">Member profiles</h2>
        </div>
      </div>

      <div className="staff-preview-note shared-student-workspace-note" aria-label="Shared student workspace note">
        <strong>{deploymentMode==="demo"?"Fictional browser-local profiles":"Workspace profiles"}</strong>
        <span>{deploymentMode==="demo"?"Use fictional information only. Changes stay in this browser, not a shared staff account.":"Shared profile access requires verified organization membership and scoped storage."}</span>
      </div>

      <div className="profile-layout">
        <label>
          Active profile
          <select
            value={selectedProfileId ?? ""}
            onChange={(event) => onSelectProfile(event.target.value)}
          >
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.name}
              </option>
            ))}
          </select>
        </label>

        <form className="compact-form" onSubmit={handleAddProfile}>
          <label>
            Add profile
            <div className="inline-control-row">
              <input
                type="text"
                value={newProfileName}
                placeholder="Student name"
                onChange={(event) => setNewProfileName(event.target.value)}
              />
              <button type="submit">Add</button>
            </div>
          </label>
        </form>
      </div>

      {selectedProfile ? (
        <div className="profile-editor">
          <label>
            Profile name
            <input
              type="text"
              value={selectedProfile.name}
              onChange={(event) =>
                onUpdateProfile(selectedProfile.id, { name: event.target.value })
              }
            />
          </label>

          <label>
            Support notes
            <textarea
              value={selectedProfile.notes ?? ""}
              rows="3"
              placeholder="Access needs, prompts, reinforcement preferences, sensory notes, etc."
              onChange={(event) =>
                onUpdateProfile(selectedProfile.id, { notes: event.target.value })
              }
            />
          </label>

          <fieldset className="independence-settings">
            <legend>Student independence settings</legend>
            <p className="field-help">
              These options decide how much the student/client can plan independently in Student Mode.
            </p>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={independenceSettings.studentCanBuildSchedule}
                onChange={(event) =>
                  updateIndependenceSetting("studentCanBuildSchedule", event.target.checked)
                }
              />
              <span>
                <strong>Student can build schedule</strong>
                <small>Add approved activities from Plan My Day.</small>
              </span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={independenceSettings.studentCanReorderSchedule}
                onChange={(event) =>
                  updateIndependenceSetting("studentCanReorderSchedule", event.target.checked)
                }
              />
              <span>
                <strong>Student can reorder schedule</strong>
                <small>Move activities up or down in their own plan.</small>
              </span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={independenceSettings.studentCanRemoveActivities}
                onChange={(event) =>
                  updateIndependenceSetting("studentCanRemoveActivities", event.target.checked)
                }
              />
              <span>
                <strong>Student can remove activities</strong>
                <small>Remove an activity they added by mistake or no longer need.</small>
              </span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={independenceSettings.studentCanAddCustomActivities}
                onChange={(event) =>
                  updateIndependenceSetting("studentCanAddCustomActivities", event.target.checked)
                }
              />
              <span>
                <strong>Student can add custom activity</strong>
                <small>Type or dictate an activity that staff can refine later.</small>
              </span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={independenceSettings.studentCanClearSchedule}
                onChange={(event) =>
                  updateIndependenceSetting("studentCanClearSchedule", event.target.checked)
                }
              />
              <span>
                <strong>Student can start schedule over</strong>
                <small>Allows clearing the current schedule from Student Mode.</small>
              </span>
            </label>
          </fieldset>

<MemberDisplaySettings displaySettings={displaySettings} selectedProfile={selectedProfile} onUpdateProfile={onUpdateProfile} updateDisplaySetting={updateDisplaySetting}/>

<div className="staff-preview-note" aria-label="Student Mode preview summary">
  <strong>Student Mode preview</strong>
  <span>{getStudentPreviewSummary()}</span>
  <small>
    Touch size: {displaySettings.touchSize}. Text/visual display: {displaySettings.textDisplay}. Visual preference: {getVisualPreferenceLabel(displaySettings)}. Navigation: {displaySettings.studentNavigationPreset ?? "core"}. Panel layout: {displaySettings.studentPanelLayout ?? "grouped"}.
  </small>
</div>

          <div className="profile-meta">
            <span>{selectedProfile.activities.length} activities in current schedule</span>
            <button
              type="button"
              className="small-danger-button"
              onClick={() => onDeleteProfile(selectedProfile.id)}
              disabled={profiles.length <= 1}
            >
              Delete profile
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
