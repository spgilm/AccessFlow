/** Backup and snapshot orchestration. Read and validate a candidate, retain a review until explicit confirmation, and apply only through the workspace setters. Cloud access depends on configured authenticated integration; demo must remain isolated. */
import { getTodayDateKey } from "../utils/documentationHelpers.js";
import {
  downloadTextFile,
  validateBackupPayload,
} from "../utils/exportHelpers.js";
import { useEffect, useRef, useState } from "react";
import { inspectBackupImport } from "../utils/importHelpers.js";
import {backupReviewSummary,canRestoreBackup} from "../utils/backupReviewSummary.js";
import { buildCurrentWorkspacePayload } from "../utils/workspacePayloadHelpers.js";
import {
  loadLatestWorkspaceSnapshot,
  saveWorkspaceSnapshot,
} from "../services/supabaseWorkspace.js";
import { formatCloudError } from "../utils/cloudErrorHelpers.js";

/** Coordinate file import/export and existing cloud snapshots; never perform a partial restore. */
export function useCloudSnapshotActions({
  workspaceMembership,
  workspaceData,
  workspaceDataFingerprint,
  setProfiles,
  setTemplates,
  setSelectedProfileId,
  setDocumentationDate,
  setScheduleDate,
  setMode,
  setStudentViewMode,
  setSelectedActivityId,
  setCopyStatus,
  setExportStatus,
  setImportStatus,
  setSyncStatus,
  setIsSyncing,
  setAnnouncement,
  setSyncMetadata,
  markWorkspaceClean,
  markNextWorkspaceClean,
  markWorkspaceDirty,
}) {
  const [pendingImport,setPendingImport]=useState(null);
  const request=useRef(0);
  const scope=JSON.stringify([workspaceMembership?.userId??null,workspaceMembership?.organizationId??null]);
  // Retain current scope/fingerprint for asynchronous cloud-load admission.
  const currentWorkspace=useRef({scope,fingerprint:workspaceDataFingerprint});
  currentWorkspace.current={scope,fingerprint:workspaceDataFingerprint};
  // Apply only the reviewed normalized payload; callers own validation and consent.

  /** Apply an already accepted portable payload via state setters. Validation occurs before this boundary. */
function applyImportedWorkspace(imported) {
    setProfiles(imported.profiles);
    setTemplates(imported.templates);
    setSelectedProfileId(imported.selectedProfileId);
    setDocumentationDate(imported.documentationDate || getTodayDateKey());
    setScheduleDate(imported.scheduleDate || imported.documentationDate || getTodayDateKey());
    setMode(imported.mode);
    setStudentViewMode(imported.studentViewMode);

    const nextProfile =
      imported.profiles.find((profile) => profile.id === imported.selectedProfileId) ??
      imported.profiles[0];

    setSelectedActivityId(nextProfile?.activities?.[0]?.id ?? null);
  }

  // Serialize the current workspace into a portable local JSON download.

  /** Serialize the current portable workspace for a user-requested download. */
function handleExportBackup() {
    const payload = buildCurrentWorkspacePayload(workspaceData);

    const filename = `${getTodayDateKey()}-accessflow-backup.json`;
    downloadTextFile(filename, JSON.stringify(payload, null, 2), "application/json");
    setExportStatus("Backup exported.");
    setImportStatus("");
  }

  // Read asynchronously; a newer file selection or cancellation invalidates the request token.

  /** Read the selected file and prepare review; selecting a file alone does not authorize replacement. */
function handleImportBackup(file) {
    const token=++request.current;
    setPendingImport(null);
    setImportStatus("Reading backup for review…");
    const reader = new FileReader();

    // Parse and inspect without mutating any workspace state.
    reader.onload = () => {
      if(token!==request.current)return;
      try {
        const payload = JSON.parse(String(reader.result));
        const validationError = validateBackupPayload(payload);

        if (validationError) {
          setImportStatus(validationError);
          return;
        }

        const preview=inspectBackupImport(payload.data,{currentProfiles:workspaceData.profiles});
        setPendingImport({...preview,reviewId:token,fingerprint:workspaceDataFingerprint,scope,fileName:file.name});
        setImportStatus("");
      } catch(error) {
        setImportStatus(error instanceof SyntaxError?"Could not import backup. Make sure the file is valid JSON.":"Could not review backup. "+error.message);
      }
    };

    // Ignore errors from an obsolete read, so newer feedback is not overwritten.
    reader.onerror = () => {
      if(token!==request.current)return;
      setImportStatus("Could not read the selected backup file.");
    };

    reader.readAsText(file);
  }

  // Discard only the candidate and its consent, never current documentation.

  /** Discard the pending review without applying its candidate. */
function cancelImport(){
    request.current++;
    setPendingImport(null);
    setImportStatus("Import cancelled. Current workspace unchanged.");
  }
  const importStale=Boolean(pendingImport&&(pendingImport.stale||pendingImport.fingerprint!==workspaceDataFingerprint||pendingImport.scope!==scope));
  // Once invalidated, returning to an earlier selection cannot revive consent.
  useEffect(()=>{
    if(importStale&&!pendingImport?.stale)setPendingImport(p=>p?{...p,stale:true}:p);
  },[importStale,pendingImport?.stale]);
  // Refuse missing, lossy, or stale previews before applying any data.

  /** Confirm the pending review, including acknowledgement of omissions where required. */
function confirmImport(acknowledgedOmissions=false){
    if(!pendingImport||!canRestoreBackup({...pendingImport,stale:importStale},acknowledgedOmissions))return;
    applyImportedWorkspace(pendingImport.imported);
    request.current++;
    setPendingImport(null);
    setImportStatus("Backup imported.");
    setExportStatus("");
    setCopyStatus("");
    setAnnouncement("AccessFlow backup imported.");
    markWorkspaceDirty("Imported backup is only in this browser until you save a new cloud snapshot.");
  }
  // Existing cloud loads use the same blocking historical integrity inspection.

  /** Inspect a supplied payload and compare retained history before applying any accepted replacement. */
function restoreWorkspaceFromPayload(payload, sourceLabel = "backup", options = {}) {
    const validationError = validateBackupPayload(payload);

    if (validationError) {
      throw new Error(validationError);
    }

    const preview=inspectBackupImport(payload.data,{currentProfiles:workspaceData.profiles});
    if(preview.excluded)throw Error("Snapshot restore blocked: "+preview.excluded+" historical record exclusions or conflicts detected. Current workspace unchanged.");
    const {omitted,changedDaily}=backupReviewSummary(preview);
    if(omitted)throw Error("Snapshot restore blocked: "+omitted+" saved records would be omitted. Export current data and review a local backup replacement instead.");
    if(changedDaily)throw Error("Snapshot restore requires local replacement review: editable daily notes would change. Export current data and inspect a local backup first.");
    const imported=preview.imported;
    request.current++;
    setPendingImport(null);

    if (options.markCloudClean) {
      markNextWorkspaceClean();
    } else {
      markWorkspaceDirty("Restored workspace is local until you save a new cloud snapshot.");
    }

    applyImportedWorkspace(imported);
    setCopyStatus("");
    setExportStatus("");
    setImportStatus("");
    setSyncStatus(`Workspace restored from ${sourceLabel}.`);
  }

  // Save the captured workspace and mark only that fingerprint clean.

  /** Use the authenticated snapshot service and report success or failure through status state. */
async function handleSaveCloudSnapshot() {
    setIsSyncing(true);
    setSyncStatus("");

    try {
      const payload = buildCurrentWorkspacePayload(workspaceData);
      const saved = await saveWorkspaceSnapshot(payload,workspaceMembership);
      const savedAt = saved?.updated_at ?? new Date().toISOString();

      markWorkspaceClean(workspaceDataFingerprint);
      setSyncMetadata((current) => ({
        ...current,
        lastSavedAt: savedAt,
        lastSnapshotId: saved?.id ?? current.lastSnapshotId ?? null,
      }));
      setSyncStatus(`Shared staff workspace saved at ${new Date(savedAt).toLocaleString()}. Other staff can load this student list.`);
    } catch (error) {
      setSyncStatus(formatCloudError("Cloud save", error));
    } finally {
      setIsSyncing(false);
    }
  }

  // Require confirmation before requesting the latest shared snapshot.

  /** Request the latest snapshot; route loaded data through the backup review boundary. */
async function handleLoadCloudSnapshot() {
    const shouldLoad = window.confirm(
      "Load the latest shared staff workspace? This will replace the current browser workspace with the latest shared student list for this workspace label."
    );

    if (!shouldLoad) {
      setSyncStatus("Cloud load cancelled. Current browser workspace was not changed.");
      return;
    }

    setIsSyncing(true);
    setSyncStatus("");

    try {
      const snapshot = await loadLatestWorkspaceSnapshot(workspaceMembership);

      if (!snapshot?.payload) {
        setSyncStatus("No shared staff workspace snapshot found yet. Save one from any staff account first.");
        return;
      }

      if(currentWorkspace.current.scope!==scope||currentWorkspace.current.fingerprint!==workspaceDataFingerprint)throw Error("Current workspace changed during cloud load; request a new load.");
      restoreWorkspaceFromPayload(snapshot.payload, "shared staff workspace", { markCloudClean: true });
      const loadedAt = snapshot.updated_at ?? snapshot.created_at ?? new Date().toISOString();
      setSyncMetadata((current) => ({
        ...current,
        lastLoadedAt: loadedAt,
        lastSnapshotId: snapshot.id ?? current.lastSnapshotId ?? null,
      }));
    } catch (error) {
      setSyncStatus(formatCloudError("Cloud load", error));
    } finally {
      setIsSyncing(false);
    }
  }

  return {
    handleExportBackup,
    handleImportBackup,
    importPreview:pendingImport?{reviewId:pendingImport.reviewId,replacement:pendingImport.replacement,historicalReplacement:pendingImport.historicalReplacement,fileName:pendingImport.fileName,profiles:pendingImport.imported.profiles.length,templates:pendingImport.imported.templates.length,issues:pendingImport.issues,compatibility:pendingImport.compatibility,excluded:pendingImport.excluded,stale:importStale}:null,
    cancelImport,
    confirmImport,
    handleSaveCloudSnapshot,
    handleLoadCloudSnapshot,
  };
}
