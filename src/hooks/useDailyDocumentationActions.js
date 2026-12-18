/**
 * useDailyDocumentationActions
 *
 * Groups daily-note copy/download/update handlers outside App.jsx.
 */
import {
  createBlankDailyNote,
} from "../utils/documentationHelpers.js";
import {
  buildSafeFilename,
  downloadTextFile,
} from "../utils/exportHelpers.js";

export function useDailyDocumentationActions({
  selectedProfile,
  dailyDocumentation,
  documentationDate,
  updateSelectedProfile,
  clearPortableStatuses,
  setCopyStatus,
}) {
  function handleUpdateDailyNote(nextDailyNote) {
    if (!selectedProfile) {
      return;
    }

    updateSelectedProfile((profile) => ({
      ...profile,
      documentationByDate: {
        ...(profile.documentationByDate ?? {}),
        [documentationDate]: {
          ...createBlankDailyNote(documentationDate),
          ...nextDailyNote,
          date: documentationDate,
          updatedAt: new Date().toISOString(),
        },
      },
    }));

    clearPortableStatuses();
  }

  async function handleCopyDailyNote() {
    const text = dailyDocumentation.text;

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard API unavailable.");
      }

      await navigator.clipboard.writeText(text);
      setCopyStatus("Progress note copied.");
    } catch {
      setCopyStatus("Copy unavailable. Select the generated note text and copy it manually.");
    }
  }

  function handleDownloadDailyNote() {
    const filename = `${documentationDate}-${buildSafeFilename(selectedProfile?.name)}-accessflow-note.txt`;
    const content = dailyDocumentation.text;

    downloadTextFile(filename, content, "text/plain");
    setCopyStatus("Daily note downloaded.");
  }

  function handleDownloadActivityCsv() {
    const filename = `${documentationDate}-${buildSafeFilename(selectedProfile?.name)}-activity-summary.csv`;
    const content = dailyDocumentation.activityCsv;

    downloadTextFile(filename, content, "text/csv");
    setCopyStatus("Activity CSV downloaded.");
  }

  function handleDownloadDailyEvidenceCsv(){
    const filename=`${documentationDate}-${buildSafeFilename(selectedProfile?.name)}-date-summary.csv`;
    downloadTextFile(filename,dailyDocumentation.evidenceCsv,"text/csv");
    setCopyStatus("Date summary CSV downloaded.");
  }

  function handleDownloadDailySupportCsv(){
    const filename=`${documentationDate}-${buildSafeFilename(selectedProfile?.name)}-dated-support-events.csv`;
    downloadTextFile(filename,dailyDocumentation.supportCsv,"text/csv");
    setCopyStatus("Selected-date support CSV downloaded.");
  }

  return {
    handleDownloadDailySupportCsv,
    handleUpdateDailyNote,
    handleCopyDailyNote,
    handleDownloadDailyNote,
    handleDownloadActivityCsv,
    handleDownloadDailyEvidenceCsv,
  };
}
