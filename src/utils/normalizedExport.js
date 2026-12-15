/**
 * Normalized export scaffold.
 *
 * This converts the current snapshot-shaped data into table-like arrays that
 * match the direction of the v20/v23 normalized Supabase schema.
 */
import { trackingForProfile } from "./tracking.js";
import { normalizeCareReviewEvents } from "./careReviewEvents.js";
import {normalizeHandoffReviews} from "./handoffReview.js";
import { normalizeBedCheckNights,normalizeBedCheckPreference } from "./unitBedChecks.js";
import { normalizeCareObservations } from "./careObservations.js";
import {normalizeCarePlanRevisions} from "./carePlanRegister.js";
import { normalizeCareSchedule,normalizeCareScheduleRevisions } from "./careSchedule.js";

export function buildNormalizedWorkspaceExport({ profiles = [], templates = [] } = {}) {
  const normalized = {
    exportedAt: new Date().toISOString(),
    schema: "accessflow-normalized-v23",
    profiles: [],
    schedules: [],
    activities: [],
    steps: [],
    supportEvents: [],
    supportObservations: [],
    checkIns: [],
    sessionNotes: [],
    publishedFormVersions: [],
    measurements: [],
    formSubmissions: [],
    careObservations: [],
    carePlanRevisions: [],
    careReviewEvents: [],
    handoffReviews: [],
    careSchedules: [],
    careScheduleRevisions: [],
    bedCheckNights: [],
    bedCheckPreferences: [],
    eventTimers: [],
    eventCounters: [],
    measurementCorrections: [],
    containerPresets: [],
    progressGoals: [],
    dailyNotes: [],
    choiceBoardItems: [],
    visualLibraryItems: [],
    templates,
  };

  profiles.forEach((profile) => {
    normalized.profiles.push({
      id: profile.id,
      name: profile.name,
      notes: profile.notes ?? "",
      displaySettings: profile.displaySettings ?? {},
      independenceSettings: profile.independenceSettings ?? {},
      transitionSettings: profile.transitionSettings ?? {},
      reinforcementSettings: profile.reinforcementSettings ?? {},
      regulationPlan: profile.regulationPlan ?? {},
    });

    const schedulesByDate = profile.schedulesByDate ?? {};
    const scheduleDates = Object.keys(schedulesByDate);

    if (scheduleDates.length === 0 && Array.isArray(profile.activities)) {
      normalized.schedules.push({
        id: `${profile.id}-legacy-schedule`,
        profileId: profile.id,
        scheduleDate: "legacy",
      });

      profile.activities.forEach((activity, index) => {
        addActivityRows(normalized, activity, `${profile.id}-legacy-schedule`, index);
      });
    }

    scheduleDates.forEach((dateKey) => {
      const scheduleId = `${profile.id}-${dateKey}`;

      normalized.schedules.push({
        id: scheduleId,
        profileId: profile.id,
        scheduleDate: dateKey,
      });

      (schedulesByDate[dateKey]?.activities ?? []).forEach((activity, index) => {
        addActivityRows(normalized, activity, scheduleId, index);
      });
    });

    for(const submission of profile.formSubmissions ?? []) normalized.formSubmissions.push({ ...submission, profileId: profile.id });
    const bedPref=normalizeBedCheckPreference(profile.bedCheckPreference);if(bedPref)normalized.bedCheckPreferences.push({...bedPref,profileId:profile.id});
    normalized.bedCheckNights.push(...normalizeBedCheckNights(profile.bedCheckNights).map(n=>({...n,profileId:profile.id})));
    normalized.careSchedules.push({profileId:profile.id,...normalizeCareSchedule(profile.careSchedule)});
    normalized.careScheduleRevisions.push(...normalizeCareScheduleRevisions(profile.careScheduleRevisions).map(r=>({...r,profileId:profile.id})));
    normalized.careReviewEvents.push(...normalizeCareReviewEvents(profile).map(row=>({...row,profileId:profile.id})));
    normalized.handoffReviews.push(...normalizeHandoffReviews(profile));
    normalized.careObservations.push(...normalizeCareObservations(profile.careObservations).map(row=>({...row,profileId:profile.id})));
    normalized.carePlanRevisions.push(...normalizeCarePlanRevisions(profile.carePlanRevisions).map(row=>({...row,profileId:profile.id})));
    const tracking = trackingForProfile(profile);
    for (const [key, rows] of [["measurements", tracking.measurements], ["eventTimers", tracking.timers], ["eventCounters", tracking.counters], ["measurementCorrections", tracking.measurementCorrections], ["containerPresets", tracking.containerPresets]]) {
      normalized[key].push(...rows.map(row => ({ ...row, profileId: profile.id })));
    }

    (profile.supportEvents ?? []).forEach((event) => {
      normalized.supportEvents.push({
        ...event,
        profileId: profile.id,
      });
    });

    // Additive table-like projections retain complete saved payloads and original profile identity.
    // Authoring/response drafts are not published versions or submitted notes.
    for(const key of ["supportObservations","checkIns","sessionNotes"]){
      for(const row of profile[key]??[])normalized[key].push({...row,profileId:profile.id});
    }
    for(const version of profile.formWorkspace?.templates??[])normalized.publishedFormVersions.push({...version,profileId:profile.id});

    (profile.progressGoals ?? []).forEach((goal) => {
      normalized.progressGoals.push({
        ...goal,
        profileId: profile.id,
      });
    });

    Object.entries(profile.documentationByDate ?? {}).forEach(([dateKey, note]) => {
      normalized.dailyNotes.push({
        ...note,
        profileId: profile.id,
        date: dateKey,
      });
    });

    (profile.choiceBoardItems ?? []).forEach((item, index) => {
      normalized.choiceBoardItems.push({
        ...item,
        profileId: profile.id,
        sortOrder: index,
      });
    });

    (profile.visualLibrary ?? []).forEach((item) => {
      normalized.visualLibraryItems.push({
        ...item,
        profileId: profile.id,
      });
    });
  });

  return normalized;
}

function addActivityRows(normalized, activity, scheduleId, sortOrder) {
  normalized.activities.push({
    id: activity.id,
    scheduleId,
    label: activity.label,
    visual: activity.visual ?? null,
    completed: Boolean(activity.completed),
    sortOrder,
    timerMinutes: activity.timerMinutes ?? 0,
    ...(typeof activity.plannedStartTime==="string"&&activity.plannedStartTime?{plannedStartTime:activity.plannedStartTime}:{}),
    category: activity.category ?? "General",
  });

  (activity.steps ?? []).forEach((step, index) => {
    normalized.steps.push({
      id: step.id,
      activityId: activity.id,
      label: step.label,
      visual: step.visual ?? null,
      completed: Boolean(step.completed),
      promptLevel: step.promptLevel ?? "",
      timerMinutes: step.timerMinutes ?? 0,
      sortOrder: index,
    });
  });
}
