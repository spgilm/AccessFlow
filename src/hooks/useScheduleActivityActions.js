/** Schedule command factory. Receives current profile/schedule and action callbacks. Member-specific commands must check independence settings, preserve explicit completion and use immutable updates for the dated schedule. */
import { getIndependenceSettings } from "../data/independenceSettings.js";
import { generateActivityFromTask } from "../services/taskGenerator.js";
import { cloneBankChoiceForSchedule } from "../utils/templateHelpers.js";
import {
  areAllStepsComplete,
  plannedActivityTime,
  memberActivityTimerMinutes,
  moveItemById,
  updateActivityById,
} from "../utils/activityHelpers.js";

export function useScheduleActivityActions({
  selectedProfile,
  activities,
  activityBank,
  scheduleDate,
  selectedActivityId,
  setSelectedActivityId,
  updateSelectedProfileActivities,
  clearPortableStatuses,
  setAnnouncement,
  confirmMajorStudentAction,
  playStudentAudioFeedback,
}) {

  /** Reconcile selected activity after a schedule mutation. */
function ensureSelectedActivityExists(nextActivities) {
    if (!selectedActivityId) {
      return;
    }

    const stillExists = nextActivities.some((activity) => activity.id === selectedActivityId);

    if (!stillExists) {
      setSelectedActivityId(nextActivities[0]?.id ?? null);
    }
  }

  /** Create an activity from the supplied task using the existing task generator. */
async function handleAddActivity(taskText) {
    if (!selectedProfile) {
      return;
    }

    const activity = await generateActivityFromTask(taskText);

    updateSelectedProfileActivities((currentActivities) => [...currentActivities, activity]);
    setSelectedActivityId(activity.id);
    clearPortableStatuses();
    setAnnouncement(`${activity.label} added to today’s schedule.`);
  }

  /** Apply the member-specific add flow, honoring configured independence rules. */
async function handleStudentAddActivity(request) {
  if (!selectedProfile) {
    return;
  }

  const settings = getIndependenceSettings(selectedProfile);

  if (!settings.studentCanBuildSchedule) {
    setAnnouncement("Staff support is required to add activities for this profile.");
    return;
  }

  let activity = null;

  if (typeof request === "string") {
    activity = await generateActivityFromTask(request);
  } else if (request?.type === "bank") {
    const choice = activityBank.find((item) => item.id === request.choiceId);

    if (!choice) {
      setAnnouncement("That bank choice is no longer available.");
      return;
    }

    activity = cloneBankChoiceForSchedule(choice);
  } else if (request?.type === "custom") {
    if(!settings.studentCanAddCustomActivities){setAnnouncement("Staff support is required to create custom activities for this profile.");return;}
    activity = await generateActivityFromTask(request.taskText, {
      customSteps: request.stepLabels,
      preserveSuggestedVisuals:request.preserveSuggestedVisuals===true,
    });
    // Timers apply only to explicit nonblank custom steps, not automatic suggestions.
    if(Array.isArray(request.stepLabels)&&request.stepLabels.length&&Array.isArray(request.stepTimers)&&request.stepLabels.length===activity.steps.length&&request.stepTimers.length===activity.steps.length){
      activity.steps=activity.steps.map((step,index)=>{
        const minutes=memberActivityTimerMinutes(request.stepTimers[index]);
        return minutes?{...step,timerMinutes:minutes}:step;
      });
    }
    activity.pendingReview = true;
    const time=plannedActivityTime(request.plannedStartTime);
    if(time)activity.plannedStartTime=time;
    const minutes=memberActivityTimerMinutes(request.timerMinutes);
    if(minutes)activity.timerMinutes=minutes;
  }

  if (!activity) {
    setAnnouncement("Choose an activity before adding it to the schedule.");
    return;
  }

  updateSelectedProfileActivities((currentActivities) => [...currentActivities, activity]);
  setSelectedActivityId(activity.id);
  clearPortableStatuses();
  setAnnouncement(`${activity.label} added to the schedule.`);
}

  /** Apply the supplied template using the current schedule context. */
async function handleApplyDailyTemplate(template) {
  if (!selectedProfile || !template?.tasks?.length) {
    setAnnouncement("Choose a daily template before applying it.");
    return;
  }

  const generatedActivities = [];

  for (const task of template.tasks) {
    generatedActivities.push(await generateActivityFromTask(task));
  }

  const append=template.appendToSchedule===true;
  updateSelectedProfileActivities(current=>append?[...current,...generatedActivities]:generatedActivities);
  setSelectedActivityId(generatedActivities[0]?.id ?? null);
  clearPortableStatuses();
  setAnnouncement(`${template.label} ${append?"added to":"applied to"} ${scheduleDate}.`);
}

  /** Set the current activity selection; do not record completion. */
function handleSelectActivity(activityId) {
    setSelectedActivityId(activityId);
  }

  /** Toggle the explicitly selected activity's completion state. */
function handleToggleActivityComplete(activityId) {
    const currentActivity = activities.find((activity) => activity.id === activityId);

    if (
      currentActivity &&
      !currentActivity.completed &&
      !confirmMajorStudentAction(`Mark ${currentActivity.label} and all smaller steps as done?`)
    ) {
      setAnnouncement("Activity was not marked done.");
      return;
    }

    updateSelectedProfileActivities((currentActivities) =>
      currentActivities.map((activity) => {
        if (activity.id !== activityId) {
          return activity;
        }

        const nextCompleted = !activity.completed;

        return {
          ...activity,
          completed: nextCompleted,
          steps: activity.steps.map((step) => ({
            ...step,
            completed: nextCompleted,
          })),
        };
      })
    );

    if (selectedActivityId === activityId && !currentActivity?.completed) {
      setSelectedActivityId(null);
    }

    clearPortableStatuses();

    if (currentActivity) {
      const message = currentActivity.completed ? `${currentActivity.label} not done.` : `${currentActivity.label} done.`;
      setAnnouncement(message);
      playStudentAudioFeedback(message);
    }
  }

  /** Toggle an identified step and derive activity completion using the established rule. */
function handleToggleStep(activityId, stepId) {
    const currentActivity = activities.find((activity) => activity.id === activityId);
    const updatedStepsForSelectedActivity = currentActivity?.steps.map((step) =>
      step.id === stepId ? { ...step, completed: !step.completed } : step
    );
    const willCompleteSelectedActivity =
      currentActivity &&
      selectedActivityId === activityId &&
      updatedStepsForSelectedActivity.length > 0 &&
      updatedStepsForSelectedActivity.every((step) => step.completed);

    updateSelectedProfileActivities((currentActivities) =>
      updateActivityById(currentActivities, activityId, (activity) => {
        const updatedSteps = activity.steps.map((step) =>
          step.id === stepId ? { ...step, completed: !step.completed } : step
        );

        const updatedActivity = {
          ...activity,
          steps: updatedSteps,
        };

        return {
          ...updatedActivity,
          completed: areAllStepsComplete(updatedActivity),
        };
      })
    );

    if (willCompleteSelectedActivity) {
      setSelectedActivityId(null);
    }

    clearPortableStatuses();

    const currentStep = currentActivity?.steps.find((step) => step.id === stepId);
    if (currentStep) {
      const message = currentStep.completed ? `${currentStep.label} not done.` : `${currentStep.label} done.`;
      setAnnouncement(message);
      playStudentAudioFeedback(message);
    }
  }

  /** Move one activity within the dated schedule. */
function handleMoveActivity(activityId, direction) {
    updateSelectedProfileActivities((currentActivities) =>
      moveItemById(currentActivities, activityId, direction)
    );
  }

  /** Member move command; verify the configured independence allowance. */
function handleStudentMoveActivity(activityId, direction) {
    const settings = getIndependenceSettings(selectedProfile);

    if (!settings.studentCanReorderSchedule) {
      setAnnouncement("Staff has not enabled schedule reordering for this profile.");
      return;
    }

    handleMoveActivity(activityId, direction);
    clearPortableStatuses();
    setAnnouncement("Schedule order changed.");
  }

  /** Member removal command; respect existing permission and confirmation settings. */
function handleStudentRemoveActivity(activityId) {
    const settings = getIndependenceSettings(selectedProfile);

    if (!settings.studentCanRemoveActivities) {
      setAnnouncement("Staff has not enabled activity removal for this profile.");
      return;
    }

    const activity = activities.find((item) => item.id === activityId);

    if (
      activity &&
      !confirmMajorStudentAction(`Remove ${activity.label} from the schedule?`)
    ) {
      setAnnouncement("Activity was not removed.");
      return;
    }

    handleDeleteActivity(activityId);
    setAnnouncement("Activity removed from the schedule.");
  }

  /** Patch the specified activity while retaining identity. */
function handleUpdateActivity(activityId, patch) {
    updateSelectedProfileActivities((currentActivities) =>
      updateActivityById(currentActivities, activityId, (activity) => ({
        ...activity,
        ...patch,
        visual: patch.visual ?? activity.visual,
      }))
    );
  }

  /** Patch the specified step in its containing activity. */
function handleUpdateStep(activityId, stepId, patch) {
    updateSelectedProfileActivities((currentActivities) =>
      updateActivityById(currentActivities, activityId, (activity) => ({
        ...activity,
        steps: activity.steps.map((step) =>
          step.id === stepId
            ? {
                ...step,
                ...patch,
                visual: patch.visual ?? step.visual,
              }
            : step
        ),
      }))
    );
  }

  /** Record the selected prompt level through the existing step update path. */
function handleUpdateStepPrompt(activityId, stepId, promptLevel) {
    handleUpdateStep(activityId, stepId, { promptLevel });
    setAnnouncement("Support level recorded.");
  }

  /** Clear the identified activity review marker. */
function handleDismissReview(activityId) {
    handleUpdateActivity(activityId, { pendingReview: false });
    setAnnouncement("Review dismissed.");
  }

  /** Append a step to its identified activity. */
function handleAddStep(activityId, step) {
    updateSelectedProfileActivities((currentActivities) =>
      updateActivityById(currentActivities, activityId, (activity) => ({
        ...activity,
        completed: false,
        steps: [...activity.steps, step],
      }))
    );
  }

  /** Delete the identified step through the existing schedule reducer. */
function handleDeleteStep(activityId, stepId) {
    updateSelectedProfileActivities((currentActivities) =>
      updateActivityById(currentActivities, activityId, (activity) => {
        const updatedSteps = activity.steps.filter((step) => step.id !== stepId);
        const updatedActivity = {
          ...activity,
          steps: updatedSteps,
        };

        return {
          ...updatedActivity,
          completed: areAllStepsComplete(updatedActivity),
        };
      })
    );
    clearPortableStatuses();
  }

  /** Move a step within its own activity. */
function handleMoveStep(activityId, stepId, direction) {
    updateSelectedProfileActivities((currentActivities) =>
      updateActivityById(currentActivities, activityId, (activity) => ({
        ...activity,
        steps: moveItemById(activity.steps, stepId, direction),
      }))
    );
  }

  /** Remove an activity and reconcile selection. */
function handleDeleteActivity(activityId) {
    updateSelectedProfileActivities((currentActivities) => {
      const updatedActivities = currentActivities.filter((activity) => activity.id !== activityId);
      ensureSelectedActivityExists(updatedActivities);
      return updatedActivities;
    });

    clearPortableStatuses();
    setAnnouncement("Activity deleted.");
  }

  /** Clear the current editable schedule through the existing command. */
function handleClearSchedule() {
    updateSelectedProfileActivities(() => []);
    setSelectedActivityId(null);
    clearPortableStatuses();
    setAnnouncement("Selected profile schedule cleared.");
  }

  /** Apply the member-specific clear workflow with its configured safeguards. */
function handleStudentClearSchedule() {
    if (!selectedProfile) {
      return;
    }

    const settings = getIndependenceSettings(selectedProfile);

    if (!settings.studentCanClearSchedule) {
      setAnnouncement("Staff has not enabled schedule clearing for this profile.");
      return;
    }

    const shouldClear = confirmMajorStudentAction("Start this schedule over? This clears the current activities for this profile in this browser.");

    if (!shouldClear) {
      setAnnouncement("Schedule was not cleared.");
      return;
    }

    updateSelectedProfileActivities(() => []);
    setSelectedActivityId(null);
    clearPortableStatuses();
    setAnnouncement("Schedule cleared. Choose activities to add to the schedule.");
  }

  return {
    handleAddActivity,
    handleStudentAddActivity,
    handleApplyDailyTemplate,
    handleSelectActivity,
    handleToggleActivityComplete,
    handleToggleStep,
    handleMoveActivity,
    handleStudentMoveActivity,
    handleStudentRemoveActivity,
    handleUpdateActivity,
    handleUpdateStep,
    handleUpdateStepPrompt,
    handleDismissReview,
    handleAddStep,
    handleDeleteStep,
    handleMoveStep,
    handleDeleteActivity,
    handleClearSchedule,
    handleStudentClearSchedule,
  };
}
