/** Controlled member schedule-independence preferences. The parent owns the
 * profile and merges explicit patches. These choices are capability settings,
 * not an assessment, consent record, or backend permission.
 * @param {object} props normalized settings and single-field update callback.
 */
export default function MemberIndependenceSettings({independenceSettings,updateIndependenceSetting}){
 return (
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
 );
}
