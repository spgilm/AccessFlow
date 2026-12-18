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

/** Select First/Then projection. */
export function getFirstThenActivities(activities) {
  const firstIndex = activities.findIndex((activity) => !activity.completed);

  if (firstIndex === -1) {
    return {
      first: null,
      then: null,
      allDone: activities.length > 0,
    };
  }

  return {
    first: activities[firstIndex] ?? null,
    then: activities[firstIndex + 1] ?? null,
    allDone: false,
  };
}

/** Optional wall-clock plan, not a timestamp or a claim that a task occurred. */
export function plannedActivityTime(value){
 return typeof value==="string"&&/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value)?value:"";
}
/** Explicit local countdown; no completion or observation is inferred. */
export function remainingTimerSeconds(deadline,now){
 if(!Number.isFinite(deadline)||!Number.isFinite(now))return 0;
 return Math.max(0,Math.ceil((deadline-now)/1000));
}

/** In-app reminders compare a local calendar date and wall-clock minutes. They
 * never infer completion, dispatch support records, or fire on other dates. */
export function scheduledReminderRows(activities,scheduleDate,now,leadMinutes=5){
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))return [];
 const date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
 if(scheduleDate!==date)return [];
 const current=now.getHours()*60+now.getMinutes();
 return (Array.isArray(activities)?activities:[]).flatMap(activity=>{
  const time=plannedActivityTime(activity.plannedStartTime);
  if(activity.completed||!time)return [];
  const [h,m]=time.split(":").map(Number),delta=h*60+m-current;
  return delta>=0&&delta<=leadMinutes?[{id:activity.id,label:activity.label,time,minutes:delta}]:[];
 });
}

/** New member-authored timers use bounded whole minutes. Existing saved timers are
 * not normalized or rewritten by this helper. */
export function memberActivityTimerMinutes(value){
 if(typeof value!=="number"&&typeof value!=="string")return 0;
 if(typeof value==="string"&&!/^\d{1,3}$/.test(value.trim()))return 0;
 const minutes=Number(value);
 return Number.isInteger(minutes)&&minutes>=1&&minutes<=120?minutes:0;
}

/** Filter empty draft rows together with their timers, retaining exact row pairing. */
export function memberTimedStepDrafts(labels,timers){
 if(!Array.isArray(labels))return [];
 return labels.flatMap((label,index)=>{
  const text=String(label??"").trim();
  return text?[{label:text,timerMinutes:memberActivityTimerMinutes(Array.isArray(timers)?timers[index]:null)}]:[];
 });
}

/** Keep the selected draft step after removal; if it was removed, select its
 * successor or the last surviving step. This changes only the local cursor. */
export function memberStepIndexAfterRemoval(selectedIndex,removedIndex,length){
 if(length<=1)return 0;
 const selected=Math.max(0,Math.min(length-1,selectedIndex));
 if(removedIndex<0||removedIndex>=length)return selected;
 return Math.min(length-2,selected-(removedIndex<selected?1:0));
}
