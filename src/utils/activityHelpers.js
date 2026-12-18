/** Pure activity-list operations. Stable IDs identify affected rows; caller owns persistence and authorization. */

/** Apply supplied updater to matching activity. */
export function updateActivityById(activities, activityId, updater) {
  return activities.map((activity) =>
    activity.id === activityId ? updater(activity) : activity
  );
}

/** Reorder identified item within list bounds. */
export function moveItemById(items, itemId, direction) {
  const currentIndex = items.findIndex((item) => item.id === itemId);

  if (currentIndex === -1) {
    return items;
  }

  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

  if (targetIndex < 0 || targetIndex >= items.length) {
    return items;
  }

  const nextItems = [...items];
  const [movedItem] = nextItems.splice(currentIndex, 1);
  nextItems.splice(targetIndex, 0, movedItem);

  return nextItems;
}

/** Derive completion using existing step rule. */
export function areAllStepsComplete(activity) {
  return activity.steps.length > 0 && activity.steps.every((step) => step.completed);
}

/** Select the first unfinished row and its successor without modifying the schedule.
 * The First/Then view deliberately shows the immediate following row, even if completed.
 * The daily focus view instead previews the next unfinished row.
 */
export function getFirstThenActivities(activities, { nextIncomplete = false } = {}) {
  const firstIndex = activities.findIndex((activity) => !activity.completed);

  if (firstIndex === -1) {
    return {
      first: null,
      then: null,
      allDone: activities.length > 0,
    };
  }

  let nextIndex = firstIndex + 1;
  if (nextIncomplete) {
    while (nextIndex < activities.length && activities[nextIndex].completed) {
      nextIndex += 1;
    }
  }

  return {
    first: activities[firstIndex] ?? null,
    then: activities[nextIndex] ?? null,
    allDone: false,
  };
}
