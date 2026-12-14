/** Mode, theme and date commands. Change presentation settings and keep the editable schedule date distinct from documentation date. Staff unlocking is prototype UI protection, not backend authorization. */
import { getTodayDateKey } from "../utils/documentationHelpers.js";
import { getScheduleForDate } from "../utils/scheduleDateHelpers.js";

export function useModeDateActions({
  selectedProfile,
  safeStaffSecurity,
  staffUnlocked,
  setStaffUnlocked,
  setMode,
  setTheme,
  setStudentViewMode,
  setScheduleDate,
  setDocumentationDate,
  setSelectedActivityId,
  clearPortableStatuses,
  setAnnouncement,
}) {

  /** Change workspace mode through existing staff gate and lock behavior. */
function handleModeChange(nextMode) {
    if (nextMode === "staff" && safeStaffSecurity.pinEnabled && !staffUnlocked) {
      const enteredPin = window.prompt("Enter staff PIN");

      if (enteredPin !== safeStaffSecurity.pin) {
        setAnnouncement("Staff PIN incorrect.");
        return;
      }

      setStaffUnlocked(true);
    }

    setMode(nextMode);
    setAnnouncement(`${nextMode === "student" ? "Student" : "Staff"} Mode selected.`);
  }

  /** Apply the requested presentation theme. */
function handleThemeChange(nextTheme) {
    const safeTheme = nextTheme === "dark" ? "dark" : "light";
    setTheme(safeTheme);
    setAnnouncement(`${safeTheme === "dark" ? "Dark" : "Light"} mode selected.`);
  }

  /** Change the selected member layout. */
function handleStudentViewModeChange(nextViewMode) {
    setStudentViewMode(nextViewMode);

    const viewLabel = nextViewMode === "firstThen" ? "First / Then" : "My Schedule";
    setAnnouncement(`${viewLabel} view selected.`);
  }

  /** Change the editable schedule date and reconcile activity selection. */
function handleScheduleDateChange(nextDate) {
    const safeDate = nextDate || getTodayDateKey();
    setScheduleDate(safeDate);
    setDocumentationDate(safeDate);
    setSelectedActivityId(getScheduleForDate(selectedProfile, safeDate)[0]?.id ?? null);
    clearPortableStatuses();
    setAnnouncement(`Schedule date changed to ${safeDate}.`);
  }

  /** Change the documentation context independently of the schedule. */
function handleDocumentationDateChange(nextDate) {
    setDocumentationDate(nextDate || getTodayDateKey());
    clearPortableStatuses();
  }

  return {
    handleModeChange,
    handleThemeChange,
    handleStudentViewModeChange,
    handleScheduleDateChange,
    handleDocumentationDateChange,
  };
}
