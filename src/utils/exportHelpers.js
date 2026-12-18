/** Portable backup and export formatting. Produce fictional JSON, CSV and text; validation alone does not authorize restore. */
import {
  buildActivityBreakdown,
  buildDailyProgressNote,
  getCompletionStats,
} from "./documentationHelpers.js";

export const ACCESSFLOW_BACKUP_VERSION = "accessflow-backup-v1";

/** Create versioned payload from supplied workspace data. */
export function buildBackupPayload({
  profiles,
  templates,
  selectedProfileId,
  documentationDate,
  scheduleDate,
  mode,
  studentViewMode,
}) {
  return {
    app: "AccessFlow",
    backupVersion: ACCESSFLOW_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      profiles,
      templates,
      selectedProfileId,
      documentationDate,
      ...(scheduleDate!==undefined?{scheduleDate}:{}),
      mode,
      studentViewMode,
    },
  };
}

/** Check supported outer structure before deeper review. */
export function validateBackupPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return "Backup file is not valid JSON data.";
  }

  if (payload.app !== "AccessFlow") {
    return "Backup file does not appear to be an AccessFlow backup.";
  }

  if (!payload.data || typeof payload.data !== "object") {
    return "Backup file is missing the data section.";
  }

  if (!Array.isArray(payload.data.profiles)) {
    return "Backup file is missing profiles.";
  }

  if (!Array.isArray(payload.data.templates)) {
    return "Backup file is missing templates.";
  }

  if (payload.data.profiles.length === 0) {
    return "Backup file must contain at least one profile.";
  }

  return "";
}

/** Create user-triggered browser download from supplied MIME and content. */
export function downloadTextFile(filename, content, mimeType = "text/plain") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

/** Normalize filename fragment. */
export function buildSafeFilename(value) {
  return String(value || "accessflow")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80) || "accessflow";
}

/** Escape CSV field according to existing quoting rules. */
function csvEscape(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

/** Build CSV from supplied profile, activities and note. */
export function buildActivityCsv(profile, activities, dailyNote, {unavailablePercent=false}={}) {
  const rows = [
    [
      "date",
      "profile",
      "activity",
      "activity_status",
      "completed_steps",
      "total_steps",
      "step_percent",
      "prompt_level",
      "engagement",
    ],
  ];

  for (const activity of activities) {
    const totalSteps = activity.steps.length;
    const completedSteps = activity.steps.filter((step) => step.completed).length;
    const stepPercent = totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100);

    rows.push([
      dailyNote.date,
      profile?.name ?? "Unknown profile",
      activity.label,
      activity.completed ? "complete" : "not complete",
      completedSteps,
      totalSteps,
      totalSteps===0&&unavailablePercent?"":`${stepPercent}%`,
      dailyNote.promptLevel || "Not recorded",
      dailyNote.engagement || "Not recorded",
    ]);
  }

  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

/** Build textual summary from supplied records. */
export function buildExportSummary(profile, activities, dailyNote) {
  const stats = getCompletionStats(activities);

  return [
    `Profile: ${profile?.name ?? "Unknown profile"}`,
    `Date: ${dailyNote.date}`,
    `Activities: ${stats.completedActivities}/${stats.totalActivities}`,
    `Steps: ${stats.completedSteps}/${stats.totalSteps}`,
    ``,
    buildActivityBreakdown(activities),
    ``,
    buildDailyProgressNote(profile, activities, dailyNote),
  ].join("\n");
}
