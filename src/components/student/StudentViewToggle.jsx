/** Controlled member layout/view selection. Requests a presentation change without mutating activity records. */
export default function StudentViewToggle({ viewMode, onViewModeChange }) {
  const normalizedMode = viewMode === "firstThen" ? "firstThen" : "schedule";

  return (
    <div className="student-view-toggle" role="group" aria-label="Choose student view">
      <button
        type="button"
        className={normalizedMode === "schedule" ? "is-active" : ""}
        onClick={() => onViewModeChange("schedule")}
        aria-pressed={normalizedMode === "schedule"}
      >
        My Schedule
      </button>
      <button
        type="button"
        className={normalizedMode === "firstThen" ? "is-active" : ""}
        onClick={() => onViewModeChange("firstThen")}
        aria-pressed={normalizedMode === "firstThen"}
      >
        First / Then
      </button>
    </div>
  );
}
