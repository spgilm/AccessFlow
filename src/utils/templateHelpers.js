/** Clone activities between templates, choice banks and schedules. Preserve existing identity and completion reset rules; no source mutation. */
import { createId } from "./formatters.js";

/** Clone activities for profile schedule. */
export function cloneActivitiesForProfile(activities) {
  return activities.map((activity) => ({
    ...activity,
    id: createId("activity"),
    completed: false,
    pendingReview: false,
    steps: activity.steps.map((step) => ({
      ...step,
      id: createId("step"),
      completed: false,
    })),
  }));
}

/** Create template copies. */
export function cloneActivitiesForTemplate(activities) {
  return activities.map((activity) => ({
    ...activity,
    id: createId("template-activity"),
    completed: false,
    steps: activity.steps.map((step) => ({
      ...step,
      id: createId("template-step"),
      completed: false,
    })),
  }));
}

/** Create approved-choice representation. */
export function cloneActivityForChoiceBank(activity) {
  return {
    ...activity,
    id: createId("bank-activity"),
    completed: false,
    pendingReview: false,
    steps: activity.steps.map((step) => ({
      ...step,
      id: createId("bank-step"),
      completed: false,
    })),
  };
}

/** Create a newly scheduled activity from a choice. */
export function cloneBankChoiceForSchedule(choice) {
  return {
    ...choice,
    id: createId("activity"),
    completed: false,
    pendingReview: false,
    steps: choice.steps.map((step) => ({
      ...step,
      id: createId("step"),
      completed: false,
    })),
  };
}
